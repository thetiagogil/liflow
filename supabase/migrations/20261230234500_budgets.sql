-- How much a person wants to spend in a category each month, at most.
create table public.budgets (
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_id uuid not null,
  -- Only what is spent has a limit.
  kind text not null default 'expense' check (kind = 'expense'),
  cents bigint not null check (cents between 1 and 100000000000),
  created_at timestamptz not null default now(),
  primary key (owner_id, category_id),
  foreign key (owner_id, kind, category_id) references public.categories (owner_id, kind, id)
);

create index budgets_by_category on public.budgets (owner_id, kind, category_id);

alter table public.budgets enable row level security;

revoke all on public.budgets from public, anon, authenticated, service_role;
grant select, delete, insert (category_id, cents), update (category_id, cents)
  on public.budgets to authenticated;

create policy "People read their own budgets"
  on public.budgets for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "People add their own budgets"
  on public.budgets for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "People change their own budgets"
  on public.budgets for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "People delete their own budgets"
  on public.budgets for delete to authenticated
  using ((select auth.uid()) = owner_id);
