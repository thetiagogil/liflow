-- Any save or delete of the app can be taken back for a short time.
--
-- A request that can be undone names itself in the header "x-undo". While it
-- runs, each row that it changes is kept as it was, also in the rows that
-- follow, such as the splits of an entry. Anything else, such as an assistant
-- or taking back an agreement, names nothing, and nothing is kept.

-- Outside the tables that the app can reach.
create schema undo;
revoke all on schema undo from public, anon, authenticated, service_role;

create table undo.changes (
  id bigint generated always as identity primary key,
  owner_id uuid not null references auth.users (id) on delete cascade,
  request_id uuid not null,
  happened_at timestamptz not null default now(),
  table_name text not null,
  -- Empty for a row that was added, or that was deleted.
  old_row jsonb,
  new_row jsonb
);

create index changes_by_owner on undo.changes (owner_id, request_id, id);

alter table undo.changes enable row level security;
revoke all on undo.changes from public, anon, authenticated, service_role;

-- What another rule works out is not compared, and comes back by that rule.
create function undo.compare(one jsonb)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select one - 'others_cents';
$$;

create function undo.keep_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  person constant uuid := (select auth.uid());
  request constant uuid :=
    nullif(nullif(current_setting('request.headers', true), '')::json ->> 'x-undo', '')::uuid;
  old_row constant jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end;
  new_row constant jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end;
begin
  if request is null or person is null
    or (coalesce(new_row, old_row) ->> 'owner_id')::uuid is distinct from person
  then
    return null;
  end if;

  -- Only the last one can be undone, so nothing older is kept.
  delete from undo.changes where owner_id = person and request_id <> request;
  insert into undo.changes (owner_id, request_id, table_name, old_row, new_row)
  values (person, request, tg_table_name, old_row, new_row);
  return null;
end;
$$;

-- Puts back every row of one request, the last one first, or none of them. A
-- row that changed since then is never written over.
create function public.undo_change(in_request uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  person constant uuid := (select auth.uid());
  change record;
  columns text;
  done bigint;
  total integer := 0;
begin
  -- What follows a row comes back before it, so the links wait for all of them.
  set constraints all deferred;
  for change in
    select * from undo.changes
    where owner_id = person
      and request_id = in_request
      and happened_at > now() - interval '1 hour'
    order by id desc
    for update
  loop
    total := total + 1;
    if change.new_row is null then
      execute format(
        'insert into public.%1$I select * from jsonb_populate_record(null::public.%1$I, $1)',
        change.table_name
      ) using change.old_row;
      continue;
    end if;

    if change.old_row is null then
      execute format(
        'delete from public.%I as rows where owner_id = $1 and undo.compare(to_jsonb(rows)) = undo.compare($2)',
        change.table_name
      ) using person, change.new_row;
    else
      select string_agg(quote_ident(attname), ', ' order by attnum) into columns
      from pg_catalog.pg_attribute
      where attrelid = format('public.%I', change.table_name)::regclass
        and attnum > 0
        and not attisdropped
        and attname <> 'others_cents';
      execute format(
        'update public.%1$I as rows set (%2$s) = (select %2$s from jsonb_populate_record(null::public.%1$I, $3)) where owner_id = $1 and undo.compare(to_jsonb(rows)) = undo.compare($2)',
        change.table_name, columns
      ) using person, change.new_row, change.old_row;
    end if;
    get diagnostics done = row_count;
    if done <> 1 then
      raise exception 'It changed since then.' using errcode = 'PT409';
    end if;
  end loop;

  if total = 0 then
    raise exception 'There is nothing to undo.' using errcode = 'PT409';
  end if;
  set constraints all immediate;
  delete from undo.changes where owner_id = person and request_id = in_request;
end;
$$;

-- Without the agreement, nothing about the health of a person is left here.
create function undo.forget_person()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from undo.changes where owner_id = old.owner_id;
  return null;
end;
$$;

revoke all on function
  undo.compare, undo.keep_change, undo.forget_person, public.undo_change
  from public, anon, authenticated, service_role;
grant execute on function public.undo_change to authenticated;

-- A link between two tables is still checked at once, except while undoing.
do $$
declare
  link record;
begin
  for link in
    select conrelid::regclass as name, conname from pg_catalog.pg_constraint
    where contype = 'f' and connamespace = 'public'::regnamespace
  loop
    execute format('alter table %s alter constraint %I deferrable initially immediate', link.name, link.conname);
  end loop;
end;
$$;

create trigger forget_person
  after delete on public.health_agreements
  for each row execute function undo.forget_person();

-- What a person logs, and on which days, can be undone. The yes itself can't.
create trigger keep_change
  after update on public.health_agreements
  for each row execute function undo.keep_change();

do $$
declare
  name text;
begin
  foreach name in array array[
    'accounts', 'appointments', 'balance_checks', 'budgets', 'categories',
    'entries', 'goal_moves', 'goals', 'habit_ticks', 'habits', 'list_items',
    'lists', 'meals', 'medicines', 'nights', 'pains', 'people', 'plan_items',
    'plan_ticks', 'quiet_days', 'repeats', 'splits', 'vaccines', 'weights',
    'workouts'
  ]
  loop
    execute format(
      'create trigger keep_change after insert or update or delete on public.%I for each row execute function undo.keep_change()',
      name
    );
  end loop;
end;
$$;
