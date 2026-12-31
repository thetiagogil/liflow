-- A balance counts only until today in Portugal. An entry with a later date
-- waits for its day.
create or replace view public.account_balances with (security_invoker = true) as
select
  accounts.id as account_id,
  (accounts.starting_cents + coalesce(sum(moves.cents), 0))::bigint as cents
from public.accounts
left join (
  select account_id, happened_on,
    case when kind in ('income', 'gain', 'payback_in') then cents else -cents end as cents
  from public.entries
  union all
  select to_account_id, happened_on, cents from public.entries where kind = 'transfer'
) as moves
  on moves.account_id = accounts.id
  and moves.happened_on <= (now() at time zone 'Europe/Lisbon')::date
group by accounts.id;
