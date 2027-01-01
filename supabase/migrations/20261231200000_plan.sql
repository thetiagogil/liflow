-- The weekly plan: what a person wants to do on which days, and what they did.
-- It is health data too, and the first text people agreed to didn't have it.

-- A new text needs a new yes. It never goes back to an older one, and only the
-- database writes the date.
create function public.renew_health_agreement(in_version smallint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.health_agreements set text_version = in_version, agreed_at = now()
  where owner_id = (select auth.uid()) and text_version < in_version;
end;
$$;

-- Something to do every week. It counts from `starts_on` to `ends_on`, so that
-- changing the plan never changes the days before.
create table public.plan_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.health_agreements (owner_id) on delete cascade,
  title text not null check (title = btrim(title) and char_length(title) between 1 and 60),
  days text[] not null
    check (days <@ array['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] and cardinality(days) between 1 and 7),
  -- Only a workout has them. When it is done, it is logged with these minutes.
  minutes smallint check (minutes between 1 and 1440),
  starts_on date not null,
  ends_on date check (ends_on >= starts_on),
  created_at timestamptz not null default now(),
  unique (owner_id, id)
);

-- Something of the plan that was done on a day.
create table public.plan_ticks (
  owner_id uuid not null default auth.uid() references public.health_agreements (owner_id) on delete cascade,
  item_id uuid not null,
  day date not null,
  -- The workout that says so. Without it, this was not done.
  workout_id uuid references public.workouts (id) on delete cascade,
  ticked_at timestamptz not null default now(),
  primary key (owner_id, item_id, day),
  foreign key (owner_id, item_id) references public.plan_items (owner_id, id) on delete cascade
);

create index plan_ticks_by_day on public.plan_ticks (owner_id, day);
create index plan_ticks_by_workout on public.plan_ticks (workout_id);

alter table public.plan_items enable row level security;
alter table public.plan_ticks enable row level security;
revoke all on public.plan_items, public.plan_ticks from public, anon, authenticated, service_role;
grant select, delete, insert (title, days, minutes, starts_on, created_at), update (title, days, minutes, ends_on)
  on public.plan_items to authenticated;
grant select, delete, insert (item_id, day, workout_id), update (item_id)
  on public.plan_ticks to authenticated;

create policy "People use their own plan" on public.plan_items for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check (
    (select auth.uid()) = owner_id
    -- The text that has the plan in it.
    and exists (select 1 from public.health_agreements where text_version >= 2)
  );
create policy "People use their own ticks" on public.plan_ticks for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check (
    (select auth.uid()) = owner_id
    and (workout_id is null or exists (select 1 from public.workouts where id = workout_id))
  );

-- Adds something to the plan, or changes it from today on.
create function public.save_plan_item(in_id uuid, in_title text, in_days text[], in_minutes smallint)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  today constant date := (now() at time zone 'Europe/Lisbon')::date;
  old record;
  new_id uuid;
  -- A new version keeps the place of the old one in the list.
  added_at timestamptz := now();
begin
  if in_id is not null then
    select * into old from public.plan_items where id = in_id and ends_on is null for update;
    if not found then
      raise exception 'This is not in the plan.' using errcode = 'P0002';
    end if;
    -- What was done today is of the new plan, so the workout it logged is too,
    -- but only with nothing changed.
    update public.workouts set name = in_title, minutes = in_minutes
    from public.plan_ticks
    where item_id = in_id and plan_ticks.day = today and workouts.id = workout_id
      and workouts.created_at = ticked_at and in_minutes is not null
      and name = old.title and workouts.minutes = old.minutes and note = '';
    if old.starts_on >= today then
      update public.plan_items set title = in_title, days = in_days, minutes = in_minutes where id = in_id;
      return;
    end if;
    update public.plan_items set ends_on = today - 1 where id = in_id;
    added_at := old.created_at;
  end if;

  insert into public.plan_items (title, days, minutes, starts_on, created_at)
    values (in_title, in_days, in_minutes, today, added_at) returning id into new_id;
  -- What was already done today stays done.
  update public.plan_ticks set item_id = new_id where item_id = in_id and day = today;
end;
$$;

-- Takes something out of the plan from today on.
create function public.end_plan_item(in_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  today constant date := (now() at time zone 'Europe/Lisbon')::date;
begin
  delete from public.plan_items where id = in_id and starts_on >= today;
  delete from public.plan_ticks where item_id = in_id and day >= today;
  update public.plan_items set ends_on = today - 1 where id = in_id and ends_on is null;
end;
$$;

-- Says that something of the plan was done on a day, or takes that back. A
-- workout is logged in the same step, unless the day already has it.
create function public.tick_plan_item(in_id uuid, in_day date, in_done boolean)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  item record;
  tick record;
  workout uuid;
begin
  -- One at a time, so that two fast taps don't log two workouts.
  select * into item from public.plan_items where id = in_id for update;
  if not found
    or in_day > (now() at time zone 'Europe/Lisbon')::date
    or in_day < item.starts_on or in_day > coalesce(item.ends_on, in_day)
    or not lower(to_char(in_day, 'Dy')) = any (item.days)
  then
    raise exception 'This is not in the plan of that day.' using errcode = 'P0002';
  end if;

  select * into tick from public.plan_ticks where item_id = in_id and day = in_day;
  if in_done = found then
    return;
  end if;

  if not in_done then
    delete from public.plan_ticks where item_id = in_id and day = in_day;
    -- The workout goes too, but only the one this made, and with nothing changed.
    delete from public.workouts
    where id = tick.workout_id and created_at = tick.ticked_at
      and name = item.title and minutes = item.minutes and note = '';
    return;
  end if;

  if item.minutes is not null
    and exists (select 1 from public.health_agreements where 'workouts' = any (tracks))
  then
    select id into workout from public.workouts
    where day = in_day and lower(name) = lower(item.title)
      and not exists (select 1 from public.plan_ticks where workout_id = workouts.id)
    order by created_at limit 1;
    if workout is null then
      insert into public.workouts (day, name, minutes)
        values (in_day, item.title, item.minutes) returning id into workout;
    end if;
  end if;
  insert into public.plan_ticks (item_id, day, workout_id) values (in_id, in_day, workout);
end;
$$;

revoke all on function public.renew_health_agreement, public.save_plan_item,
  public.end_plan_item, public.tick_plan_item
  from public, anon, authenticated, service_role;
grant execute on function public.renew_health_agreement, public.save_plan_item,
  public.end_plan_item, public.tick_plan_item to authenticated;
