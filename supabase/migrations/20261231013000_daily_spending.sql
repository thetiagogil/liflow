-- What was spent on each day, with the same rules as monthly_totals: only
-- expenses, and only your share of what is split.
create view public.daily_spending with (security_invoker = true) as
select happened_on as day, sum(cents - others_cents)::bigint as cents
from public.entries
where kind = 'expense'
group by happened_on;

revoke all on public.daily_spending from public, anon, authenticated, service_role;
grant select on public.daily_spending to authenticated;
