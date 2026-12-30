-- Lists of things to buy or do. A gift list belongs to a year instead of
-- having a name, and there is only one for each year.
create table public.lists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('general', 'gifts')),
  name text not null default '' check (name = btrim(name) and char_length(name) <= 60),
  year smallint check (year between 2000 and 2100),
  happens_on date,
  created_at timestamptz not null default now(),
  constraint lists_name_check1 check ((kind = 'gifts') = (name = '')),
  constraint lists_year_check1 check ((kind = 'gifts') = (year is not null)),
  unique (owner_id, year),
  unique (owner_id, id)
);

-- So that only an expense can be what something cost.
alter table public.entries
  add constraint entries_owner_id_id_kind_key unique (owner_id, id, kind);

-- One thing in a list. What it cost is its expense, or an amount written by
-- hand, never both. An expense belongs to one thing only.
create table public.list_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  list_id uuid not null,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 100),
  person_id uuid,
  planned_cents bigint check (planned_cents >= 0),
  is_done boolean not null default false,
  real_cents bigint check (real_cents >= 0),
  entry_id uuid,
  entry_kind text not null default 'expense' check (entry_kind = 'expense'),
  created_at timestamptz not null default now(),
  foreign key (owner_id, list_id) references public.lists (owner_id, id) on delete cascade,
  constraint list_items_person_fkey
    foreign key (owner_id, person_id) references public.people (owner_id, id),
  constraint list_items_entry_fkey
    foreign key (owner_id, entry_id, entry_kind)
    references public.entries (owner_id, id, kind) on delete set null (entry_id),
  constraint list_items_one_cost_check check (entry_id is null or real_cents is null),
  constraint list_items_done_check check (is_done or (entry_id is null and real_cents is null)),
  unique (owner_id, entry_id)
);

create index list_items_by_list on public.list_items (owner_id, list_id);
create index list_items_by_person on public.list_items (owner_id, person_id)
  where person_id is not null;

alter table public.lists enable row level security;
alter table public.list_items enable row level security;

revoke all on public.lists, public.list_items
  from public, anon, authenticated, service_role;
grant select, delete, insert (kind, name, year, happens_on), update (name, year, happens_on)
  on public.lists to authenticated;
grant select, delete,
  insert (list_id, name, person_id, planned_cents, is_done, real_cents, entry_id),
  update (name, person_id, planned_cents, is_done, real_cents, entry_id)
  on public.list_items to authenticated;

create policy "People read their own lists"
  on public.lists for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "People add their own lists"
  on public.lists for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "People change their own lists"
  on public.lists for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "People delete their own lists"
  on public.lists for delete to authenticated
  using ((select auth.uid()) = owner_id);

create policy "People read what is in their lists"
  on public.list_items for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "People add to their lists"
  on public.list_items for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "People change what is in their lists"
  on public.list_items for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "People delete from their lists"
  on public.list_items for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- Marks a thing as bought and saves its expense: both, or none of them.
-- `in_entry` has the values of `save_entry`, by name. If it already has an
-- expense, for example from a second tap, nothing is saved.
create function public.buy_list_item(in_item uuid, in_entry jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  item public.list_items;
  saved_id uuid;
begin
  select * into item from public.list_items where id = in_item for update;
  if not found then
    raise exception 'There is no such item.' using errcode = 'PT404';
  elsif item.entry_id is not null then
    raise exception 'It already has an expense.' using errcode = 'PT409';
  end if;

  saved_id := public.save_entry(
    in_kind => 'expense',
    in_cents => (in_entry ->> 'in_cents')::bigint,
    in_day => (in_entry ->> 'in_day')::date,
    in_note => coalesce(in_entry ->> 'in_note', ''),
    in_account => (in_entry ->> 'in_account')::uuid,
    in_category => (in_entry ->> 'in_category')::uuid,
    in_person => (in_entry ->> 'in_person')::uuid,
    split_by => in_entry ->> 'split_by',
    own_parts => coalesce((in_entry ->> 'own_parts')::bigint, 0),
    shares => coalesce(in_entry -> 'shares', '[]')
  );
  update public.list_items
  set is_done = true, real_cents = null, entry_id = saved_id
  where id = in_item;
  return saved_id;
end;
$$;

revoke all on function public.buy_list_item from public, anon, authenticated, service_role;
grant execute on function public.buy_list_item to authenticated;
