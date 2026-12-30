-- The places a person keeps money in.
create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 60),
  kind text not null check (kind in ('bank', 'cash', 'meal_card', 'investment')),
  -- What it had before the first movement. Whole cents, below zero for a debt.
  starting_cents bigint not null default 0
    check (starting_cents between -100000000000 and 100000000000),
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  -- Lets another table point to an account and its owner together.
  unique (owner_id, id)
);

-- Each person sees and changes only their own. An account is archived, never
-- deleted, because its movements stay.
alter table public.accounts enable row level security;

revoke all on public.accounts from public, anon, authenticated, service_role;
grant select,
  insert (name, kind, starting_cents),
  update (name, starting_cents, is_archived)
  on public.accounts to authenticated;

create policy "People read their own accounts"
  on public.accounts for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy "People add their own accounts"
  on public.accounts for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "People change their own accounts"
  on public.accounts for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
