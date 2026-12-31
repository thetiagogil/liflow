-- The body module. This is health data, so nothing is kept without a yes.

-- The yes of a person: which text they agreed to and when. Everything else in
-- this file points to it, so there is no health data without it, and taking it
-- back deletes the data in the same step.
create table public.health_agreements (
  owner_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  text_version smallint not null check (text_version > 0),
  agreed_at timestamptz not null default now(),
  -- What the person chose to log.
  tracks text[] not null
    check (tracks <@ array['weight', 'sleep', 'food', 'workouts', 'pains', 'medicines']
      and cardinality(tracks) between 1 and 6)
);

create table public.weights (
  owner_id uuid not null default auth.uid() references public.health_agreements (owner_id) on delete cascade,
  day date not null,
  grams integer not null check (grams between 20000 and 400000),
  primary key (owner_id, day)
);

-- One night, on the day the person woke up. Hours are the ones on the clock.
create table public.nights (
  owner_id uuid not null default auth.uid() references public.health_agreements (owner_id) on delete cascade,
  day date not null,
  bed_at time,
  woke_at time,
  -- How rested they felt, 5 being the best.
  rested smallint check (rested between 1 and 5),
  primary key (owner_id, day),
  check (num_nonnulls(bed_at, woke_at, rested) > 0)
);

create table public.meals (
  owner_id uuid not null default auth.uid() references public.health_agreements (owner_id) on delete cascade,
  day date not null,
  meal text not null check (meal in ('breakfast', 'lunch', 'snack', 'dinner')),
  eaten text not null check (eaten = btrim(eaten) and char_length(eaten) between 1 and 200),
  primary key (owner_id, day, meal)
);

create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.health_agreements (owner_id) on delete cascade,
  day date not null,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 60),
  minutes smallint not null check (minutes between 1 and 1440),
  -- Such as the exercises.
  note text not null default '' check (char_length(note) <= 500),
  created_at timestamptz not null default now()
);

create table public.pains (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.health_agreements (owner_id) on delete cascade,
  day date not null,
  -- Where it hurts.
  name text not null check (name = btrim(name) and char_length(name) between 1 and 60),
  score smallint not null check (score between 0 and 10),
  note text not null default '' check (char_length(note) <= 500),
  created_at timestamptz not null default now()
);

-- What was taken and when. Only a record.
create table public.medicines (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.health_agreements (owner_id) on delete cascade,
  day date not null,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 60),
  taken_at time not null,
  note text not null default '' check (char_length(note) <= 500),
  created_at timestamptz not null default now()
);

create index workouts_by_day on public.workouts (owner_id, day desc);
create index pains_by_day on public.pains (owner_id, day desc);
create index medicines_by_day on public.medicines (owner_id, day desc);

alter table public.health_agreements enable row level security;
alter table public.weights enable row level security;
alter table public.nights enable row level security;
alter table public.meals enable row level security;
alter table public.workouts enable row level security;
alter table public.pains enable row level security;
alter table public.medicines enable row level security;

revoke all on public.health_agreements, public.weights, public.nights, public.meals,
  public.workouts, public.pains, public.medicines
  from public, anon, authenticated, service_role;

-- The text and the date of a yes never change.
grant select, delete, insert (text_version, tracks), update (tracks)
  on public.health_agreements to authenticated;
grant select, delete, insert (day, grams), update (day, grams)
  on public.weights to authenticated;
grant select, delete, insert (day, bed_at, woke_at, rested), update (day, bed_at, woke_at, rested)
  on public.nights to authenticated;
grant select, delete, insert (day, meal, eaten), update (day, meal, eaten)
  on public.meals to authenticated;
grant select, delete, insert (day, name, minutes, note), update (day, name, minutes, note)
  on public.workouts to authenticated;
grant select, delete, insert (day, name, score, note), update (day, name, score, note)
  on public.pains to authenticated;
grant select, delete, insert (day, name, taken_at, note), update (day, name, taken_at, note)
  on public.medicines to authenticated;

-- Each person sees and changes only their own.
create policy "People use their own agreement" on public.health_agreements for all to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "People use their own weights" on public.weights for all to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "People use their own nights" on public.nights for all to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "People use their own meals" on public.meals for all to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "People use their own workouts" on public.workouts for all to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "People use their own pains" on public.pains for all to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "People use their own medicines" on public.medicines for all to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
