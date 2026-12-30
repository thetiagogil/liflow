-- Comparing an account with the real one.
begin;

create extension if not exists pgtap with schema extensions;
select plan(11);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');
insert into public.accounts (id, owner_id, name, kind, starting_cents) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000000', 'Bank', 'bank', 63000);

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';

select throws_ok(
  $$ select public.check_balance('aaaaaaaa-0000-0000-0000-000000000001', '2026-12-05', 50000, 0, 'Untracked') $$,
  'PT409', null,
  'a difference nobody saw is not saved'
);
select is_empty(
  $$ select 1 from public.entries union all select 1 from public.balance_checks $$,
  'and nothing is left behind'
);
select lives_ok(
  $$ select public.check_balance('aaaaaaaa-0000-0000-0000-000000000001', '2026-12-05', 50000, -13000, 'Untracked') $$,
  'what is missing is saved'
);
select results_eq(
  $$ select kind, cents, note from public.entries $$,
  $$ values ('expense'::text, 13000::bigint, 'Untracked'::text) $$,
  'as one expense when the real account has less'
);
select results_eq(
  $$ select cents from public.account_balances $$,
  $$ values (50000::bigint) $$,
  'and the balance is now the real one'
);
select public.check_balance('aaaaaaaa-0000-0000-0000-000000000001', '2026-12-06', 50500, 500, 'Untracked');
select public.check_balance('aaaaaaaa-0000-0000-0000-000000000001', '2026-12-07', 50500, 0, 'Untracked');
select results_eq(
  $$ select kind, sum(cents)::bigint from public.entries group by kind order by kind $$,
  $$ values ('expense'::text, 13000::bigint), ('income', 500) $$,
  'more in the real account is an income, and no difference adds nothing'
);
select results_eq(
  $$ select checked_on, untracked_cents from public.balance_checks order by checked_on $$,
  $$ values ('2026-12-05'::date, -13000::bigint), ('2026-12-06', 500), ('2026-12-07', 0) $$,
  'each check is kept'
);

set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
select is_empty(
  $$ select 1 from public.balance_checks $$,
  'nobody reads the checks of another person'
);
select throws_ok(
  $$ select public.check_balance('aaaaaaaa-0000-0000-0000-000000000001', '2026-12-08', 1, 1, '') $$,
  'PT409', null,
  'nobody checks the account of another person'
);
select throws_ok(
  $$ insert into public.balance_checks (account_id, checked_on, real_cents)
     values ('aaaaaaaa-0000-0000-0000-000000000001', '2026-12-08', 1) $$,
  '23503', null,
  'nobody adds a check to the account of another person'
);

set local role anon;
set local request.jwt.claims = '{}';
select throws_ok(
  $$ select 1 from public.balance_checks $$, '42501', null,
  'nobody reads checks without logging in'
);

select * from finish();
rollback;
