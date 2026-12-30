-- One row per person: how the app is set up for them.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '' check (char_length(name) <= 80),
  language text not null default 'pt-PT' check (language in ('pt-PT')),
  -- The modules that are on.
  modules text[] not null default '{finance}' check (modules <@ array['finance']),
  created_at timestamptz not null default now()
);

-- Each person reads and changes only their own row. Nobody adds or removes
-- one from the app: it comes and goes with the account.
alter table public.profiles enable row level security;

revoke all on public.profiles from public, anon, authenticated, service_role;
grant select, update (name, language, modules) on public.profiles to authenticated;

create policy "People read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "People change their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- A new account gets its profile. It runs as the owner of the table, because
-- the login service can't write to it.
create function public.create_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

revoke all on function public.create_profile() from public, anon, authenticated, service_role;

create trigger create_profile
  after insert on auth.users
  for each row execute function public.create_profile();
