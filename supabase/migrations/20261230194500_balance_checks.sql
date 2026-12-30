-- The days a person compared an account with the real one, and it was right.
create table public.balance_checks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  account_id uuid not null,
  checked_on date not null,
  -- What the real account had. Whole cents.
  real_cents bigint not null check (real_cents between -100000000000 and 100000000000),
  -- What was missing in the app, and was saved as one entry.
  untracked_cents bigint not null default 0,
  created_at timestamptz not null default now(),
  foreign key (owner_id, account_id) references public.accounts (owner_id, id)
);

create index balance_checks_by_account
  on public.balance_checks (owner_id, account_id, checked_on desc);

alter table public.balance_checks enable row level security;

revoke all on public.balance_checks from public, anon, authenticated, service_role;
grant select, insert (account_id, checked_on, real_cents, untracked_cents)
  on public.balance_checks to authenticated;

create policy "People read their own balance checks"
  on public.balance_checks for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "People add their own balance checks"
  on public.balance_checks for insert to authenticated
  with check ((select auth.uid()) = owner_id);

-- Saves a check, and what is missing as one entry. Both, or none of them.
-- `shown_cents` is the difference the person saw. If the balance changed since
-- then, nothing is saved.
create function public.check_balance(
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
begin
  select check_balance.real_cents - balances.cents into missing
  from public.account_balances as balances
  where balances.account_id = in_account;

  if missing is distinct from shown_cents then
    raise exception 'The balance changed.' using errcode = 'PT409';
  end if;

  if missing <> 0 then
    insert into public.entries (kind, cents, happened_on, account_id, note)
    values (
      case when missing > 0 then 'income' else 'expense' end,
      abs(missing), on_day, in_account, entry_note
    );
  end if;

  insert into public.balance_checks (account_id, checked_on, real_cents, untracked_cents)
  values (in_account, on_day, check_balance.real_cents, missing);
end;
$$;

revoke all on function public.check_balance from public, anon, authenticated, service_role;
grant execute on function public.check_balance to authenticated;
