-- The people someone shares things with. Only names: they have no login.
create table public.people (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 40),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  unique (owner_id, name),
  unique (owner_id, id)
);

-- A person in an entry: who paid an expense instead of the owner, or who gave
-- or got a payback. An expense that someone else paid touches no account.
alter table public.entries
  add constraint entries_owner_id_id_key unique (owner_id, id),
  add column person_id uuid,
  add constraint entries_person_fkey
    foreign key (owner_id, person_id) references public.people (owner_id, id),
  -- What the other people pay of it. Kept by the trigger below, from `splits`.
  add column others_cents bigint not null default 0,
  alter column account_id drop not null,
  drop constraint entries_kind_check,
  add constraint entries_kind_check check (
    kind in ('expense', 'income', 'transfer', 'gain', 'loss', 'payback_in', 'payback_out')
  ),
  drop constraint entries_transfer_check,
  add constraint entries_transfer_check check (
    (kind = 'transfer') = (to_account_id is not null) and to_account_id <> account_id
  ),
  add constraint entries_person_check check (
    case
      when kind in ('payback_in', 'payback_out') then person_id is not null
      when kind = 'expense' then true
      else person_id is null
    end
  ),
  add constraint entries_account_check check (
    (account_id is null) = (kind = 'expense' and person_id is not null)
  ),
  add constraint entries_others_check check (
    others_cents between 0 and cents and (others_cents = 0 or kind = 'expense')
  );

create index entries_by_person on public.entries (owner_id, person_id)
  where person_id is not null;

grant insert (person_id), update (person_id) on public.entries to authenticated;

-- The part of an expense that belongs to each of the other people. What is
-- left is the owner's.
create table public.splits (
  entry_id uuid not null,
  person_id uuid not null,
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  cents bigint not null check (cents >= 0),
  primary key (entry_id, person_id),
  foreign key (owner_id, entry_id) references public.entries (owner_id, id) on delete cascade,
  foreign key (owner_id, person_id) references public.people (owner_id, id)
);

create index splits_by_person on public.splits (owner_id, person_id);

alter table public.people enable row level security;
alter table public.splits enable row level security;

revoke all on public.people, public.splits
  from public, anon, authenticated, service_role;
grant select, insert (name), update (name, is_hidden) on public.people to authenticated;
grant select, delete, insert (entry_id, person_id, cents) on public.splits to authenticated;

create policy "People read the people they added"
  on public.people for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "People add people for themselves"
  on public.people for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "People change the people they added"
  on public.people for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "People read their own splits"
  on public.splits for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "People add their own splits"
  on public.splits for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "People delete their own splits"
  on public.splits for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- Keeps `others_cents` right, so the parts never add up to more than the
-- expense. Nobody can write that column by hand.
create function public.add_up_splits()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.entries
  set others_cents = (
    select coalesce(sum(cents), 0) from public.splits
    where splits.entry_id = entries.id
  )
  where id = coalesce(new.entry_id, old.entry_id);
  return null;
end;
$$;
revoke all on function public.add_up_splits from public, anon, authenticated, service_role;

create trigger add_up_splits
  after insert or update or delete on public.splits
  for each row execute function public.add_up_splits();

-- Saves an entry with its split: both, or none of them. Without `in_id` it is
-- a new one. `shares` is a list such as [{"person": "…", "value": 1}].
-- By "parts", each value is a weight beside `own_parts`, rounded down, so any
-- extra cent is the owner's. By "exact", each value is already in cents.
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
      (kind, cents, happened_on, note, account_id, to_account_id, category_id, person_id)
    values
      (in_kind, in_cents, in_day, in_note, in_account, in_to_account, in_category, in_person)
    returning id into saved_id;
  else
    delete from public.splits where entry_id = in_id;
    update public.entries
    set kind = in_kind, cents = in_cents, happened_on = in_day, note = in_note,
      account_id = in_account, to_account_id = in_to_account,
      category_id = in_category, person_id = in_person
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

-- What each person owes the owner. Below zero, the owner owes them.
create view public.person_balances with (security_invoker = true) as
select
  people.id as person_id,
  coalesce(sum(debts.cents), 0)::bigint as cents
from public.people
left join (
  -- Their part of what the owner paid.
  select splits.person_id, splits.cents
  from public.splits
  join public.entries on entries.id = splits.entry_id
  where entries.person_id is null
  union all
  -- The owner's part of what they paid.
  select person_id, others_cents - cents from public.entries
  where kind = 'expense' and person_id is not null
  union all
  select person_id, case kind when 'payback_in' then -cents else cents end
  from public.entries
  where kind in ('payback_in', 'payback_out')
) as debts on debts.person_id = people.id
group by people.id;

create or replace view public.account_balances with (security_invoker = true) as
select
  accounts.id as account_id,
  (accounts.starting_cents + coalesce(sum(moves.cents), 0))::bigint as cents
from public.accounts
left join (
  select account_id,
    case when kind in ('income', 'gain', 'payback_in') then cents else -cents end as cents
  from public.entries
  union all
  select to_account_id, cents from public.entries where kind = 'transfer'
) as moves on moves.account_id = accounts.id
group by accounts.id;

-- Spending is only the owner's part.
create or replace view public.monthly_totals with (security_invoker = true) as
select
  date_trunc('month', happened_on)::date as month,
  kind,
  category_id,
  sum(cents - others_cents)::bigint as cents
from public.entries
where kind in ('expense', 'income')
group by 1, 2, 3;

create or replace function public.total_entries(
  words text default null,
  in_account uuid default null,
  in_category uuid default null,
  without_category boolean default false,
  of_kind text default null,
  first_day date default null,
  last_day date default null
)
returns table (
  found bigint,
  spent_cents bigint,
  received_cents bigint,
  moved_cents bigint,
  gained_cents bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    count(*),
    coalesce(sum(cents - others_cents) filter (where kind = 'expense'), 0)::bigint,
    coalesce(sum(cents) filter (where kind = 'income'), 0)::bigint,
    coalesce(sum(cents) filter (where kind = 'transfer'), 0)::bigint,
    coalesce(sum(case kind when 'gain' then cents when 'loss' then -cents end), 0)::bigint
  from public.find_entries(
    words, in_account, in_category, without_category, of_kind, first_day, last_day
  );
$$;

revoke all on public.person_balances from public, anon, authenticated, service_role;
revoke all on function public.save_entry from public, anon, authenticated, service_role;
grant select on public.person_balances to authenticated;
grant execute on function public.save_entry to authenticated;
