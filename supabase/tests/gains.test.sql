-- Money rule 4: a gain, a loss or a transfer is never an income or an expense.
begin;

create extension if not exists pgtap with schema extensions;
select plan(8);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');
insert into public.accounts (id, owner_id, name, kind, starting_cents) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000000', 'Bank', 'bank', 50000),
  ('aaaaaaaa-0000-0000-0000-000000000002', 'aaaaaaaa-0000-0000-0000-000000000000', 'Fund', 'investment', 0);

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';

insert into public.entries (kind, cents, happened_on, account_id, to_account_id) values
  ('transfer', 10000, '2026-12-01', 'aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000002');

select lives_ok(
  $$ select public.check_balance('aaaaaaaa-0000-0000-0000-000000000002', '2026-12-05', 10500, 500, 'Untracked') $$,
  'people say what an investment is worth'
);
select results_eq(
  $$ select kind, cents, note from public.entries where kind <> 'transfer' $$,
  $$ values ('gain'::text, 500::bigint, ''::text) $$,
  'only what did not come from a transfer is a gain'
);
select public.check_balance('aaaaaaaa-0000-0000-0000-000000000002', '2026-12-06', 9800, -700, 'Untracked');
select results_eq(
  $$ select cents from public.account_balances order by cents $$,
  $$ values (9800::bigint), (40000) $$,
  'the balance is the value, after a loss too'
);
select is_empty(
  $$ select 1 from public.monthly_totals $$,
  'the month spent and received nothing'
);
select results_eq(
  $$ select * from public.total_entries() $$,
  $$ values (3::bigint, 0::bigint, 0::bigint, 10000::bigint, -200::bigint) $$,
  'gains less losses are a total of their own'
);
select results_eq(
  $$ select count(*) from public.find_entries(without_category => true) $$,
  $$ values (0::bigint) $$,
  'a gain does not ask for a category'
);

set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
select throws_ok(
  $$ select public.check_balance('aaaaaaaa-0000-0000-0000-000000000002', '2026-12-08', 1, 1, '') $$,
  'PT409', null,
  'nobody values the investment of another person'
);
select results_eq(
  $$ select gained_cents from public.total_entries() $$,
  $$ values (0::bigint) $$,
  'nobody sees the gains of another person'
);

select * from finish();
rollback;
