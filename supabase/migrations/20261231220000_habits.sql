-- What a person wants to do some times every week, on any day. Habits belong
-- to the whole app, and each can point to one module.
create table public.habits (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 60),
  module text check (module in ('finance', 'fitness', 'health')),
  times smallint not null check (times between 1 and 7),
  created_at timestamptz not null default now(),
  unique (owner_id, id)
);

-- A day a habit was done.
create table public.habit_ticks (
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  habit_id uuid not null,
  day date not null,
  primary key (habit_id, day),
  foreign key (owner_id, habit_id) references public.habits (owner_id, id) on delete cascade
);

create index habit_ticks_by_day on public.habit_ticks (owner_id, day desc);

alter table public.habits enable row level security;
alter table public.habit_ticks enable row level security;
revoke all on public.habits, public.habit_ticks from public, anon, authenticated, service_role;
grant select, delete, insert (name, module, times), update (name, module, times)
  on public.habits to authenticated;
grant select, delete, insert (habit_id, day) on public.habit_ticks to authenticated;

create policy "People use their own habits" on public.habits for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
-- A day still to come can't be done yet.
create policy "People tick their own habits" on public.habit_ticks for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check (
    (select auth.uid()) = owner_id
    and day <= (now() at time zone 'Europe/Lisbon')::date
  );

-- How many days each habit was done in each week. A week starts on Monday.
create view public.habit_weeks with (security_invoker = true) as
select habit_id, date_trunc('week', day)::date as monday, count(*)::int as done
from public.habit_ticks
group by 1, 2;
revoke all on public.habit_weeks from public, anon, authenticated, service_role;
grant select on public.habit_weeks to authenticated;
