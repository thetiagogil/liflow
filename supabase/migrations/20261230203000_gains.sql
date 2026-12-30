-- What an investment won or lost by itself. It changes the balance of the
-- account, and is never an income or an expense.
alter table public.entries
  drop constraint entries_kind_check,
  add constraint entries_kind_check
    check (kind in ('expense', 'income', 'transfer', 'gain', 'loss'));

create or replace view public.account_balances with (security_invoker = true) as
select
  accounts.id as account_id,
  (accounts.starting_cents + coalesce(sum(moves.cents), 0))::bigint as cents
from public.accounts
left join (
  select account_id, case when kind in ('income', 'gain') then cents else -cents end as cents
  from public.entries
  union all
  select to_account_id, cents from public.entries where kind = 'transfer'
) as moves on moves.account_id = accounts.id
group by accounts.id;

-- The same check as before. On an investment, the difference is what it won or
-- lost since the last time.
create or replace function public.check_balance(
  in_account uuid,
  on_day date,
  real_cents bigint,
  shown_cents bigint,
  entry_note text
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  missing bigint;
  is_investment boolean;
begin
  select check_balance.real_cents - balances.cents, accounts.kind = 'investment'
  into missing, is_investment
  from public.account_balances as balances
  join public.accounts on accounts.id = balances.account_id
  where balances.account_id = in_account;

  if missing is distinct from shown_cents then
    raise exception 'The balance changed.' using errcode = 'PT409';
  end if;

  if missing <> 0 then
    insert into public.entries (kind, cents, happened_on, account_id, note)
    values (
      case
        when is_investment and missing > 0 then 'gain'
        when is_investment then 'loss'
        when missing > 0 then 'income'
        else 'expense'
      end,
      abs(missing), on_day, in_account,
      case when is_investment then '' else entry_note end
    );
  end if;

  insert into public.balance_checks (account_id, checked_on, real_cents, untracked_cents)
  values (in_account, on_day, check_balance.real_cents, missing);
end;
$$;

create or replace function public.find_entries(
  words text default null,
  in_account uuid default null,
  in_category uuid default null,
  without_category boolean default false,
  of_kind text default null,
  first_day date default null,
  last_day date default null
)
returns setof public.entries
language sql
stable
security invoker
set search_path = ''
as $$
  select entries.*
  from public.entries
  left join public.categories on categories.id = entries.category_id
  where (in_account is null or in_account in (entries.account_id, entries.to_account_id))
    and (in_category is null or entries.category_id = in_category)
    and (not without_category or (entries.category_id is null and entries.kind in ('expense', 'income')))
    and (of_kind is null or entries.kind = of_kind)
    and (first_day is null or entries.happened_on >= first_day)
    and (last_day is null or entries.happened_on <= last_day)
    and (
      words is null
      or strpos(
        lower(extensions.unaccent(entries.note || ' ' || coalesce(categories.name, ''))),
        lower(extensions.unaccent(btrim(words)))
      ) > 0
    );
$$;

-- It now also gives what was won, less what was lost.
drop function public.total_entries;
create function public.total_entries(
  words text default null,
  in_account uuid default null,
  in_category uuid default null,
  without_category boolean default false,
  of_kind text default null,
  first_day date default null,
  last_day date default null
)
returns table (
  found bigint,
  spent_cents bigint,
  received_cents bigint,
  moved_cents bigint,
  gained_cents bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    count(*),
    coalesce(sum(cents) filter (where kind = 'expense'), 0)::bigint,
    coalesce(sum(cents) filter (where kind = 'income'), 0)::bigint,
    coalesce(sum(cents) filter (where kind = 'transfer'), 0)::bigint,
    coalesce(sum(case kind when 'gain' then cents when 'loss' then -cents end), 0)::bigint
  from public.find_entries(
    words, in_account, in_category, without_category, of_kind, first_day, last_day
  );
$$;

revoke all on function public.total_entries from public, anon, authenticated, service_role;
grant execute on function public.total_entries to authenticated;
