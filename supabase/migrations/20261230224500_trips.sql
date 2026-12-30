-- A trip is a list with its days and a budget. What was spent on it is in the
-- entries that point to it.
alter table public.lists
  add column ends_on date,
  add column budget_cents bigint check (budget_cents > 0),
  drop constraint lists_kind_check,
  add constraint lists_kind_check check (kind in ('general', 'gifts', 'trip')),
  add constraint lists_trip_check check (
    case when kind = 'trip'
      then happens_on is not null and ends_on is not null and ends_on >= happens_on
      else ends_on is null and budget_cents is null
    end
  ),
  add constraint lists_owner_id_id_kind_key unique (owner_id, id, kind);

grant insert (ends_on, budget_cents), update (ends_on, budget_cents)
  on public.lists to authenticated;

-- Without its trip, an expense stays.
alter table public.entries
  add column trip_id uuid,
  add column trip_kind text not null default 'trip' check (trip_kind = 'trip'),
  add constraint entries_trip_fkey
    foreign key (owner_id, trip_id, trip_kind)
    references public.lists (owner_id, id, kind) on delete set null (trip_id),
  add constraint entries_trip_check check (
    trip_id is null or kind in ('expense', 'payback_in', 'payback_out')
  );

create index entries_by_trip on public.entries (owner_id, trip_id)
  where trip_id is not null;

grant insert (trip_id), update (trip_id) on public.entries to authenticated;

-- The same function as before, now with the trip.
drop function public.save_entry;
create function public.save_entry(
  in_kind text,
  in_cents bigint,
  in_day date,
  in_note text default '',
  in_id uuid default null,
  in_account uuid default null,
  in_to_account uuid default null,
  in_category uuid default null,
  in_person uuid default null,
  in_trip uuid default null,
  split_by text default null,
  own_parts bigint default 0,
  shares jsonb default '[]'
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  saved_id uuid := in_id;
  all_parts numeric;
begin
  if in_id is null then
    insert into public.entries
      (kind, cents, happened_on, note, account_id, to_account_id, category_id, person_id, trip_id)
    values
      (in_kind, in_cents, in_day, in_note, in_account, in_to_account, in_category, in_person, in_trip)
    returning id into saved_id;
  else
    delete from public.splits where entry_id = in_id;
    update public.entries
    set kind = in_kind, cents = in_cents, happened_on = in_day, note = in_note,
      account_id = in_account, to_account_id = in_to_account,
      category_id = in_category, person_id = in_person, trip_id = in_trip
    where id = in_id;
    if not found then
      raise exception 'There is no such entry.' using errcode = 'PT404';
    end if;
  end if;

  if split_by = 'exact' then
    insert into public.splits (entry_id, person_id, cents)
    select saved_id, person, value
    from jsonb_to_recordset(shares) as share (person uuid, value bigint);
  elsif split_by = 'parts' then
    select own_parts + sum(value) into all_parts
    from jsonb_to_recordset(shares) as share (person uuid, value bigint);

    if own_parts < 0 or all_parts <= 0 then
      raise exception 'The parts are not right.' using errcode = '23514';
    end if;

    insert into public.splits (entry_id, person_id, cents)
    select saved_id, person, floor(in_cents * value / all_parts)::bigint
    from jsonb_to_recordset(shares) as share (person uuid, value bigint);
  end if;

  return saved_id;
end;
$$;

revoke all on function public.save_entry from public, anon, authenticated, service_role;
grant execute on function public.save_entry to authenticated;

-- What each trip cost: only the owner's part, and all of it.
create view public.trip_totals with (security_invoker = true) as
select
  lists.id as trip_id,
  coalesce(sum(entries.cents - entries.others_cents), 0)::bigint as own_cents,
  coalesce(sum(entries.cents), 0)::bigint as full_cents
from public.lists
left join public.entries on entries.trip_id = lists.id and entries.kind = 'expense'
where lists.kind = 'trip'
group by lists.id;

-- What each person moves in the debts, one row for each entry. Above zero,
-- they owe the owner.
create view public.debt_moves with (security_invoker = true) as
-- Their part of what the owner paid.
select splits.person_id, entries.trip_id, splits.cents
from public.splits
join public.entries on entries.id = splits.entry_id
where entries.person_id is null
union all
-- The owner's part of what they paid.
select person_id, trip_id, others_cents - cents from public.entries
where kind = 'expense' and person_id is not null
union all
select person_id, trip_id, case kind when 'payback_in' then -cents else cents end
from public.entries
where kind in ('payback_in', 'payback_out');

create or replace view public.person_balances with (security_invoker = true) as
select people.id as person_id, coalesce(sum(debt_moves.cents), 0)::bigint as cents
from public.people
left join public.debt_moves on debt_moves.person_id = people.id
group by people.id;

-- The same, for what is inside each trip.
create view public.trip_balances with (security_invoker = true) as
select trip_id, person_id, sum(cents)::bigint as cents
from public.debt_moves
where trip_id is not null
group by trip_id, person_id;

revoke all on public.trip_totals, public.debt_moves, public.trip_balances
  from public, anon, authenticated, service_role;
grant select on public.trip_totals, public.debt_moves, public.trip_balances to authenticated;
