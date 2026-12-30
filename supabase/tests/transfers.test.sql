-- A transfer moves money between two accounts of one person, and nothing else.
begin;

create extension if not exists pgtap with schema extensions;
select plan(12);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');
insert into public.accounts (id, owner_id, name, kind, starting_cents) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000000', 'Bank', 'bank', 10000),
  ('aaaaaaaa-0000-0000-0000-000000000002', 'aaaaaaaa-0000-0000-0000-000000000000', 'Cash', 'cash', 0),
  ('bbbbbbbb-0000-0000-0000-000000000001', 'bbbbbbbb-0000-0000-0000-000000000000', 'Second', 'bank', 500);
insert into public.categories (id, owner_id, kind, name) values
  ('aaaaaaaa-0000-0000-0000-000000000003', 'aaaaaaaa-0000-0000-0000-000000000000', 'expense', 'Food');

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';

select lives_ok(
  $$ insert into public.entries (kind, cents, happened_on, account_id, to_account_id)
     values ('transfer', 4000, '2026-12-05', 'aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000002') $$,
  'people move money between their accounts'
);
select results_eq(
  $$ select cents from public.account_balances order by cents $$,
  $$ values (4000::bigint), (6000) $$,
  'it leaves one account and arrives in the other'
);
select is_empty(
  $$ select 1 from public.monthly_totals $$,
  'a transfer is never an expense or an income'
);
select throws_ok(
  $$ insert into public.entries (kind, cents, happened_on, account_id)
     values ('transfer', 100, '2026-12-05', 'aaaaaaaa-0000-0000-0000-000000000001') $$,
  '23514', null,
  'a transfer without the other account is not saved'
);
select throws_ok(
  $$ insert into public.entries (kind, cents, happened_on, account_id, to_account_id)
     values ('transfer', 100, '2026-12-05', 'aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001') $$,
  '23514', null,
  'a transfer needs two different accounts'
);
select throws_ok(
  $$ insert into public.entries (kind, cents, happened_on, account_id, to_account_id)
     values ('expense', 100, '2026-12-05', 'aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000002') $$,
  '23514', null,
  'an expense does not arrive in another account'
);
select throws_ok(
  $$ insert into public.entries (kind, cents, happened_on, account_id, to_account_id, category_id)
     values ('transfer', 100, '2026-12-05', 'aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000002', 'aaaaaaaa-0000-0000-0000-000000000003') $$,
  '23503', null,
  'a transfer has no category'
);
select throws_ok(
  $$ insert into public.entries (kind, cents, happened_on, account_id, to_account_id)
     values ('transfer', 100, '2026-12-05', 'aaaaaaaa-0000-0000-0000-000000000001', 'bbbbbbbb-0000-0000-0000-000000000001') $$,
  '23503', null,
  'nobody moves money to the account of another person'
);
update public.entries set cents = 1000;
select results_eq(
  $$ select cents from public.account_balances order by cents $$,
  $$ values (1000::bigint), (9000) $$,
  'both accounts follow a change'
);

set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
select is_empty(
  $$ select 1 from public.entries $$,
  'nobody reads the transfers of another person'
);
select results_eq(
  $$ select cents from public.account_balances $$,
  $$ values (500::bigint) $$,
  'the transfers of another person change nothing'
);

set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';
delete from public.entries;
select results_eq(
  $$ select cents from public.account_balances order by cents $$,
  $$ values (0::bigint), (10000) $$,
  'both accounts follow a delete'
);

select * from finish();
rollback;
