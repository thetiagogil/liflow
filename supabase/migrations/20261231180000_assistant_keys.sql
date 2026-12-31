-- A key that lets an assistant outside the app, such as a chat, reach the body
-- logs of one person. It opens nothing else, and only does what they allowed.

create table public.assistant_keys (
  -- One for each person. Taking back the yes to health data deletes it too.
  owner_id uuid primary key default auth.uid() references public.health_agreements (owner_id) on delete cascade,
  -- The key itself is shown once and never kept.
  key_hash text not null unique check (key_hash ~ '^[0-9a-f]{64}$'),
  -- Which text they agreed to and when. It is not the yes to keep the data.
  text_version smallint not null check (text_version > 0),
  agreed_at timestamptz not null default now(),
  -- What it may do besides reading.
  may text[] not null default '{}' check (may <@ array['add', 'change', 'delete'] and cardinality(may) <= 3)
);

alter table public.assistant_keys enable row level security;
revoke all on public.assistant_keys from public, anon, authenticated, service_role;
grant select, delete, insert (key_hash, text_version, may), update (may)
  on public.assistant_keys to authenticated;

create policy "People use their own key" on public.assistant_keys for all to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);

-- Whose key it is, what it may do and what they log. No row means a wrong key.
-- Only the functions below use it.
create function public.open_assistant_key(in_key text)
returns table (owner_id uuid, may text[], tracks text[])
language sql
stable
security invoker
set search_path = ''
as $$
  select keys.owner_id, keys.may, agreements.tracks
  from public.assistant_keys as keys
  join public.health_agreements as agreements using (owner_id)
  where keys.key_hash = encode(sha256(convert_to(in_key, 'UTF8')), 'hex');
$$;

-- What a key opens, without saying whose it is.
create function public.describe_assistant_key(in_key text)
returns table (may text[], tracks text[])
language sql
stable
security definer
set search_path = ''
as $$
  select opened.may, opened.tracks from public.open_assistant_key(in_key) as opened;
$$;

-- What was logged between two days, a list for each thing the person logs. It
-- runs as its owner, because a key has no login, so each table is filtered here.
-- It is stable, so the database refuses any change inside it.
create function public.read_body_logs(in_key text, first_day date, last_day date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  opened record;
  result jsonb := '{}';
  one record;
  found_rows jsonb;
begin
  select * into opened from public.open_assistant_key(in_key);
  if not found then
    raise exception 'This key does not open anything.' using errcode = '28000';
  end if;

  for one in
    select * from (values
      ('weight', 'weights'), ('sleep', 'nights'), ('food', 'meals'),
      ('workouts', 'workouts'), ('pains', 'pains'), ('medicines', 'medicines')
    ) as kinds (track, table_name)
    where track = any (opened.tracks)
  loop
    execute format(
      'select coalesce(jsonb_agg(to_jsonb(logs) - ''owner_id'' - ''created_at'' order by day), ''[]'')
       from public.%I as logs where owner_id = $1 and day between $2 and $3',
      one.table_name
    ) into found_rows using opened.owner_id, first_day, last_day;
    result := result || jsonb_build_object(one.track, found_rows);
  end loop;
  return result;
end;
$$;

-- Adds, changes or deletes logs, all of them or none. Each has its `track` and
-- the columns of its table. Weights, nights and meals are found by their day,
-- and the rest by their id. Gives the rows as they are now, or as they were.
create function public.write_body_logs(in_key text, in_action text, in_logs jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  opened record;
  result jsonb := '[]';
  log jsonb;
  track text;
  table_name text;
  columns text[];
  keys text[];
  matches text;
  written jsonb;
begin
  select * into opened from public.open_assistant_key(in_key);
  if not found then
    raise exception 'This key does not open anything.' using errcode = '28000';
  end if;
  if in_action is null or not in_action = any (opened.may) then
    raise exception 'The person did not allow this key to % logs.', coalesce(in_action, 'do this to') using errcode = '42501';
  end if;

  for log in select * from jsonb_array_elements(in_logs) loop
    track := log ->> 'track';
    if track is null or not track = any (opened.tracks) then
      raise exception 'The person does not log this: %.', coalesce(track, 'nothing') using errcode = '42501';
    end if;

    -- Only names written here ever reach the commands below.
    case track
      when 'weight' then table_name := 'weights'; columns := '{day,grams}'; keys := '{day}';
      when 'sleep' then table_name := 'nights'; columns := '{day,bed_at,woke_at,rested}'; keys := '{day}';
      when 'food' then table_name := 'meals'; columns := '{day,meal,eaten}'; keys := '{day,meal}';
      when 'workouts' then table_name := 'workouts'; columns := '{day,name,minutes,note}'; keys := '{id}';
      when 'pains' then table_name := 'pains'; columns := '{day,name,score,note}'; keys := '{id}';
      when 'medicines' then table_name := 'medicines'; columns := '{day,name,taken_at,note}'; keys := '{id}';
    end case;
    select string_agg(format('logs.%1$I = given.%1$I', key), ' and ') into matches from unnest(keys) as key;

    written := null;
    case in_action
      when 'add' then
        execute format(
          'insert into public.%1$I as logs (owner_id, %2$s)
           select $1, %2$s from jsonb_populate_record(null::public.%1$I, $2)
           on conflict do nothing returning to_jsonb(logs)',
          table_name, array_to_string(columns, ', ')
        ) into written using opened.owner_id, log;
        if written is null then
          raise exception 'There is already a log of % on %.', track, log ->> 'day' using errcode = '23505';
        end if;
      when 'change' then
        execute format(
          'update public.%1$I as logs set %2$s from jsonb_populate_record(null::public.%1$I, $2) as given
           where logs.owner_id = $1 and %3$s returning to_jsonb(logs)',
          table_name,
          (select string_agg(format('%1$I = given.%1$I', name), ', ') from unnest(columns) as name),
          matches
        ) into written using opened.owner_id, log;
      when 'delete' then
        execute format(
          'delete from public.%1$I as logs using jsonb_populate_record(null::public.%1$I, $2) as given
           where logs.owner_id = $1 and %2$s returning to_jsonb(logs)',
          table_name, matches
        ) into written using opened.owner_id, log;
    end case;
    if written is null then
      raise exception 'There is no log of % with this day or id.', track using errcode = 'P0002';
    end if;

    result := result || jsonb_build_array(
      jsonb_build_object('track', track) || (written - 'owner_id' - 'created_at')
    );
  end loop;
  return result;
end;
$$;

revoke all on function public.open_assistant_key, public.describe_assistant_key,
  public.read_body_logs, public.write_body_logs
  from public, anon, authenticated, service_role;
-- Without a login. The key is what opens it.
grant execute on function public.describe_assistant_key, public.read_body_logs, public.write_body_logs to anon;
