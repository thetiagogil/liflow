-- Each person chooses the modules they use. Everyone starts with all of them,
-- as it was until now. One that is off is hidden, and keeps its data.
alter table public.profiles drop constraint profiles_modules_check;
alter table public.profiles alter column modules set default '{finance,fitness,health}';
update public.profiles set modules = '{finance,fitness,health}';
alter table public.profiles add constraint profiles_modules_check check (
  modules <@ array['finance', 'fitness', 'health'] and cardinality(modules) > 0
);

-- Turns one on or off, also when two are changed at once.
create function public.turn_module(in_module text, in_on boolean)
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.profiles
  set modules = array_remove(modules, in_module) || case when in_on then array[in_module] else '{}' end
  where id = (select auth.uid());
$$;
revoke all on function public.turn_module from public, anon, authenticated, service_role;
grant execute on function public.turn_module to authenticated;
