-- A transfer is one row: it leaves one account and arrives in another, so it
-- can never be saved by half. It is never an expense or an income.
alter table public.entries
  drop constraint entries_kind_check,
  add constraint entries_kind_check check (kind in ('expense', 'income', 'transfer')),
  add column to_account_id uuid,
  add constraint entries_to_account_fkey
    foreign key (owner_id, to_account_id) references public.accounts (owner_id, id),
  add constraint entries_transfer_check check (
    (kind = 'transfer') = (to_account_id is not null) and to_account_id is distinct from account_id
  );
alter table public.entries
  rename constraint entries_owner_id_account_id_fkey to entries_account_fkey;

create index entries_by_to_account on public.entries (owner_id, to_account_id)
  where to_account_id is not null;

grant insert (to_account_id), update (to_account_id) on public.entries to authenticated;

create or replace view public.account_balances with (security_invoker = true) as
select
  accounts.id as account_id,
  (accounts.starting_cents + coalesce(sum(moves.cents), 0))::bigint as cents
from public.accounts
left join (
  select account_id, case kind when 'income' then cents else -cents end as cents
  from public.entries
  union all
  select to_account_id, cents from public.entries where kind = 'transfer'
) as moves on moves.account_id = accounts.id
group by accounts.id;

create or replace view public.monthly_totals with (security_invoker = true) as
select
  date_trunc('month', happened_on)::date as month,
  kind,
  category_id,
  sum(cents)::bigint as cents
from public.entries
where kind in ('expense', 'income')
group by 1, 2, 3;
