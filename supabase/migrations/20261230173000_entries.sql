-- What money was spent on, or where it came from.
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('expense', 'income')),
  name text not null check (name = btrim(name) and char_length(name) between 1 and 40),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  unique (owner_id, kind, name),
  -- Lets an entry point to a category, its owner and its kind together.
  unique (owner_id, kind, id)
);

-- Everything that moves money is one row here.
create table public.entries (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('expense', 'income')),
  -- Whole cents, always above zero. The kind says which way they go.
  cents bigint not null check (cents between 1 and 100000000000),
  happened_on date not null,
  account_id uuid not null,
  category_id uuid,
  note text not null default '' check (note = btrim(note) and char_length(note) <= 200),
  created_at timestamptz not null default now(),
  -- The account and the category belong to the same person as the entry.
  foreign key (owner_id, account_id) references public.accounts (owner_id, id),
  foreign key (owner_id, kind, category_id) references public.categories (owner_id, kind, id)
);

create index entries_by_day on public.entries (owner_id, happened_on desc, created_at desc);
create index entries_by_account on public.entries (owner_id, account_id);
create index entries_by_category on public.entries (owner_id, kind, category_id);

-- A day the person said they spent nothing, so the app stops asking.
create table public.quiet_days (
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  primary key (owner_id, day)
);

alter table public.categories enable row level security;
alter table public.entries enable row level security;
alter table public.quiet_days enable row level security;

revoke all on public.categories, public.entries, public.quiet_days
  from public, anon, authenticated, service_role;

-- A category is hidden, never deleted, because its entries stay.
grant select, insert (kind, name), update (name, is_hidden)
  on public.categories to authenticated;
grant select, delete,
  insert (kind, cents, happened_on, account_id, category_id, note),
  update (kind, cents, happened_on, account_id, category_id, note)
  on public.entries to authenticated;
grant select, insert (day) on public.quiet_days to authenticated;

create policy "People read their own categories"
  on public.categories for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "People add their own categories"
  on public.categories for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "People change their own categories"
  on public.categories for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "People read their own entries"
  on public.entries for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "People add their own entries"
  on public.entries for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "People change their own entries"
  on public.entries for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "People delete their own entries"
  on public.entries for delete to authenticated
  using ((select auth.uid()) = owner_id);

create policy "People read their own quiet days"
  on public.quiet_days for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "People add their own quiet days"
  on public.quiet_days for insert to authenticated
  with check ((select auth.uid()) = owner_id);

-- The views below run as the person who asks, so the rules above still hold.

-- What each account has now.
create view public.account_balances with (security_invoker = true) as
select
  accounts.id as account_id,
  (accounts.starting_cents + coalesce(sum(
    case entries.kind when 'income' then entries.cents else -entries.cents end
  ), 0))::bigint as cents
from public.accounts
left join public.entries
  on entries.owner_id = accounts.owner_id and entries.account_id = accounts.id
group by accounts.id;

-- What was spent and received in each month, by category.
create view public.monthly_totals with (security_invoker = true) as
select
  date_trunc('month', happened_on)::date as month,
  kind,
  category_id,
  sum(cents)::bigint as cents
from public.entries
group by 1, 2, 3;

revoke all on public.account_balances, public.monthly_totals
  from public, anon, authenticated, service_role;
grant select on public.account_balances, public.monthly_totals to authenticated;

-- The categories everyone starts with. It runs as the owner of the table,
-- because the login service can't write to it.
create function public.create_categories()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.categories (owner_id, kind, name, created_at)
  select new.id, kind, name, now() + place * interval '1 millisecond'
  from (values
    (1, 'expense', 'Supermercado'),
    (2, 'expense', 'Restaurantes'),
    (3, 'expense', 'Casa'),
    (4, 'expense', 'Transportes'),
    (5, 'expense', 'Saúde'),
    (6, 'expense', 'Compras'),
    (7, 'expense', 'Lazer'),
    (8, 'expense', 'Outras despesas'),
    (9, 'income', 'Ordenado'),
    (10, 'income', 'Outras receitas')
  ) as starters (place, kind, name)
  on conflict do nothing;
  return new;
end;
$$;

revoke all on function public.create_categories() from public, anon, authenticated, service_role;

create trigger create_categories
  after insert on auth.users
  for each row execute function public.create_categories();

-- The people who were here before this file.
insert into public.categories (owner_id, kind, name, created_at)
select users.id, kind, name, now() + place * interval '1 millisecond'
from auth.users
cross join (values
  (1, 'expense', 'Supermercado'),
  (2, 'expense', 'Restaurantes'),
  (3, 'expense', 'Casa'),
  (4, 'expense', 'Transportes'),
  (5, 'expense', 'Saúde'),
  (6, 'expense', 'Compras'),
  (7, 'expense', 'Lazer'),
  (8, 'expense', 'Outras despesas'),
  (9, 'income', 'Ordenado'),
  (10, 'income', 'Outras receitas')
) as starters (place, kind, name);
