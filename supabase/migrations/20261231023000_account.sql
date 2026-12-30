-- Everything a person has here, one list of rows for each table. It reads the
-- list of tables itself, so a new table is never forgotten.
create function public.export_account()
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  result jsonb := '{}';
  one record;
  found_rows jsonb;
begin
  for one in
    select tables.relname as name, columns.attname as owner
    from pg_catalog.pg_class as tables
    join pg_catalog.pg_attribute as columns
      on columns.attrelid = tables.oid
      and columns.attname = case tables.relname when 'profiles' then 'id' else 'owner_id' end
    where tables.relnamespace = 'public'::regnamespace and tables.relkind = 'r'
    order by tables.relname
  loop
    -- The rules of each table already give only the person's own rows.
    execute format(
      'select coalesce(jsonb_agg(to_jsonb(rows) - %L), ''[]'') from public.%I as rows where %I = $1',
      one.owner, one.name, one.owner
    ) into found_rows using (select auth.uid());
    result := result || jsonb_build_object(one.name, found_rows);
  end loop;
  return result;
end;
$$;

-- Deletes the login of the person who asks. Every table follows it, in the
-- same step, so it happens completely or not at all. It runs as its owner,
-- because nobody can touch the logins, and it takes no id: only your own.
create function public.delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from auth.users where id = (select auth.uid());
  if not found then
    raise exception 'There is no account to delete.' using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.export_account, public.delete_account
  from public, anon, authenticated, service_role;
grant execute on function public.export_account, public.delete_account to authenticated;
