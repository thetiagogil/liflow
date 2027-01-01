-- The body module is now two: fitness, with weight, food, workouts and the
-- plan, and health, with sleep, pains, medicines, appointments and vaccines.

alter table public.goals drop constraint goals_module_check;
update public.goals set module = 'fitness' where module = 'body';
alter table public.goals add constraint goals_module_check check (module in ('finance', 'fitness', 'health'));

-- A visit to a doctor, a dentist or a lab, still to come or already past.
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.health_agreements (owner_id) on delete cascade,
  day date not null,
  starts_at time,
  -- Who or what it is with, such as "Dentist".
  name text not null check (name = btrim(name) and char_length(name) between 1 and 60),
  place text not null default '' check (char_length(place) <= 100),
  note text not null default '' check (char_length(note) <= 500),
  created_at timestamptz not null default now()
);

-- A vaccine that was taken, and when the next dose is due.
create table public.vaccines (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.health_agreements (owner_id) on delete cascade,
  day date not null,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 60),
  next_on date check (next_on > day),
  note text not null default '' check (char_length(note) <= 500),
  created_at timestamptz not null default now()
);

create index appointments_by_day on public.appointments (owner_id, day desc);
create index vaccines_by_day on public.vaccines (owner_id, day desc);

alter table public.appointments enable row level security;
alter table public.vaccines enable row level security;
revoke all on public.appointments, public.vaccines from public, anon, authenticated, service_role;
grant select, delete, insert (day, starts_at, name, place, note), update (day, starts_at, name, place, note)
  on public.appointments to authenticated;
grant select, delete, insert (day, name, next_on, note), update (day, name, next_on, note)
  on public.vaccines to authenticated;

-- Written only after a yes to the text that has them in it.
create policy "People use their own appointments" on public.appointments for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check (
    (select auth.uid()) = owner_id
    and exists (select 1 from public.health_agreements where text_version >= 3)
  );
create policy "People use their own vaccines" on public.vaccines for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check (
    (select auth.uid()) = owner_id
    and exists (select 1 from public.health_agreements where text_version >= 3)
  );
