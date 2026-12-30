-- Payments that come back: subscriptions, bills and salary. Nothing is saved
-- by itself. On its day, the person says whether it happened.
create table public.repeats (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('expense', 'income')),
  is_subscription boolean not null default false,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 60),
  cents bigint not null check (cents between 1 and 100000000000),
  account_id uuid not null,
  category_id uuid,
  every text not null check (every in ('week', 'month', 'year')),
  -- Every date is counted from this one, so that a payment of the 31st goes
  -- back to the 31st after a short month.
  starts_on date not null,
  next_on date not null,
  created_at timestamptz not null default now(),
  check (kind = 'expense' or not is_subscription),
  check (next_on >= starts_on),
  foreign key (owner_id, account_id) references public.accounts (owner_id, id),
  foreign key (owner_id, kind, category_id) references public.categories (owner_id, kind, id)
);

create index repeats_by_day on public.repeats (owner_id, next_on);
create index repeats_by_account on public.repeats (owner_id, account_id);
create index repeats_by_category on public.repeats (owner_id, kind, category_id);

alter table public.repeats enable row level security;

revoke all on public.repeats from public, anon, authenticated, service_role;
grant select, delete,
  insert (kind, is_subscription, name, cents, account_id, category_id, every, starts_on, next_on),
  update (kind, is_subscription, name, cents, account_id, category_id, every, starts_on, next_on)
  on public.repeats to authenticated;

create policy "People read their own repeats"
  on public.repeats for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "People add their own repeats"
  on public.repeats for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "People change their own repeats"
  on public.repeats for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "People delete their own repeats"
  on public.repeats for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- Every date of a repeat, up to the last day. A month that is too short uses
-- its last day.
create function public.repeat_dates(starts_on date, every text, last_day date)
returns setof date
language sql
immutable
set search_path = ''
as $$
  select day
  from generate_series(
    0,
    case every
      when 'week' then (last_day - starts_on) / 7
      when 'month' then (last_day - starts_on) / 28
      else (last_day - starts_on) / 365
    end
  ) as times
  cross join lateral (
    select (starts_on + case every
      when 'week' then make_interval(weeks => times)
      when 'month' then make_interval(months => times)
      else make_interval(years => times)
    end)::date as day
  ) as dates
  where day <= last_day;
$$;

-- What is still to come between two days, for everything that repeats.
create function public.coming_repeats(first_day date, last_day date)
returns table (repeat_id uuid, day date)
language sql
stable
security invoker
set search_path = ''
as $$
  select repeats.id, dates.day
  from public.repeats
  cross join lateral public.repeat_dates(repeats.starts_on, repeats.every, last_day) as dates (day)
  where dates.day >= greatest(repeats.next_on, first_day);
$$;

-- Moves a repeat to its next date without saving anything. `due_on` is the
-- date the person saw. If it already moved, for example with a second tap,
-- nothing happens.
create function public.skip_repeat(in_repeat uuid, due_on date)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  found_repeat public.repeats;
begin
  select * into found_repeat from public.repeats where id = in_repeat for update;
  if not found then
    raise exception 'There is no such repeat.' using errcode = 'PT404';
  elsif found_repeat.next_on <> due_on then
    raise exception 'It already moved to its next date.' using errcode = 'PT409';
  end if;

  update public.repeats
  set next_on = (
    select min(dates.day)
    from public.repeat_dates(starts_on, every, due_on + 367) as dates (day)
    where dates.day > due_on
  )
  where id = in_repeat;
end;
$$;

-- Saves the entry of a repeat and moves it to its next date: both, or none.
create function public.confirm_repeat(
  in_repeat uuid,
  due_on date,
  in_cents bigint,
  in_day date,
  in_account uuid
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  perform public.skip_repeat(in_repeat, due_on);

  insert into public.entries (kind, cents, happened_on, account_id, category_id, note)
  select kind, in_cents, in_day, in_account, category_id, name
  from public.repeats
  where id = in_repeat;
end;
$$;

revoke all on function
  public.repeat_dates, public.coming_repeats, public.skip_repeat, public.confirm_repeat
  from public, anon, authenticated, service_role;
grant execute on function
  public.repeat_dates, public.coming_repeats, public.skip_repeat, public.confirm_repeat
  to authenticated;
