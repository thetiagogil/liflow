-- Balances and totals, and what a second person can do to the first one's.
begin;

create extension if not exists pgtap with schema extensions;
select plan(32);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');
insert into public.accounts (id, owner_id, name, kind, starting_cents) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000000', 'First', 'bank', 10000),
  ('bbbbbbbb-0000-0000-0000-000000000001', 'bbbbbbbb-0000-0000-0000-000000000000', 'Second', 'bank', 500);
insert into public.categories (id, owner_id, kind, name) values
  ('aaaaaaaa-0000-0000-0000-000000000002', 'aaaaaaaa-0000-0000-0000-000000000000', 'expense', 'Food'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'bbbbbbbb-0000-0000-0000-000000000000', 'expense', 'Food');

-- The first person.
set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';

select is(
  (select count(*) from public.categories where name <> 'Food'), 10::bigint,
  'a new account starts with categories'
);
select lives_ok(
  $$ insert into public.entries (kind, cents, happened_on, account_id, category_id, note) values
     ('expense', 1860, '2026-11-05', 'aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000002', 'Lunch'),
     ('expense', 40, '2026-11-30', 'aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000002', ''),
     ('income', 5000, '2026-11-30', 'aaaaaaaa-0000-0000-0000-000000000001', null, 'Gift'),
     ('expense', 100, '2026-12-01', 'aaaaaaaa-0000-0000-0000-000000000001', null, 'December') $$,
  'people add entries'
);
select results_eq(
  $$ select cents from public.account_balances $$,
  $$ values (13000::bigint) $$,
  'the balance counts income and expenses, and only for its owner'
);
select results_eq(
  $$ select kind, cents from public.monthly_totals where month = '2026-11-01' order by kind $$,
  $$ values ('expense'::text, 1900::bigint), ('income', 5000) $$,
  'a month adds up its own days'
);
update public.entries set cents = 1000 where note = 'Lunch';
select results_eq(
  $$ select cents from public.account_balances $$,
  $$ values (13860::bigint) $$,
  'the balance follows a change'
);
update public.entries set kind = 'expense' where note = 'Gift';
select results_eq(
  $$ select cents from public.account_balances $$,
  $$ values (3860::bigint) $$,
  'the balance follows a change of kind'
);
delete from public.entries where note = 'Gift';
select results_eq(
  $$ select cents from public.account_balances $$,
  $$ values (8860::bigint) $$,
  'the balance follows a delete'
);
insert into public.entries (kind, cents, happened_on, account_id, note)
select 'expense', cents, (now() at time zone 'Europe/Lisbon')::date + days, 'aaaaaaaa-0000-0000-0000-000000000001', 'Near'
from (values (60, 0), (700, 1)) as near (cents, days);
select results_eq(
  $$ select cents from public.account_balances $$,
  $$ values (8800::bigint) $$,
  'the balance counts today, and not tomorrow'
);
delete from public.entries where note = 'Near';
select throws_ok(
  $$ insert into public.entries (kind, cents, happened_on, account_id)
     values ('expense', 0, '2026-12-05', 'aaaaaaaa-0000-0000-0000-000000000001') $$,
  '23514', null,
  'an entry needs an amount'
);
select throws_ok(
  $$ insert into public.entries (kind, cents, happened_on, account_id, category_id)
     values ('income', 100, '2026-12-05', 'aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000002') $$,
  '23503', null,
  'an income does not take a category of expenses'
);
select throws_ok(
  $$ insert into public.entries (kind, cents, happened_on, account_id)
     values ('expense', 100, '2026-12-05', 'bbbbbbbb-0000-0000-0000-000000000001') $$,
  '23503', null,
  'nobody spends from the account of another person'
);
select throws_ok(
  $$ insert into public.entries (kind, cents, happened_on, account_id, category_id)
     values ('expense', 100, '2026-12-05', 'aaaaaaaa-0000-0000-0000-000000000001', 'bbbbbbbb-0000-0000-0000-000000000002') $$,
  '23503', null,
  'nobody uses the category of another person'
);
select lives_ok(
  $$ update public.categories set name = 'Meals', is_hidden = true where name = 'Food' $$,
  'people rename and hide a category'
);
select throws_ok(
  $$ insert into public.categories (kind, name) values ('expense', 'Meals') $$,
  '23505', null,
  'there are no two categories with the same name'
);
select throws_ok(
  $$ delete from public.categories $$,
  '42501', null,
  'nobody deletes a category'
);
select lives_ok(
  $$ insert into public.quiet_days (day) values ('2026-12-06') $$,
  'people say a day had no expenses'
);
select isnt_empty(
  $$ with gone as (delete from public.quiet_days where day = '2026-12-06' returning day)
     select * from gone $$,
  'and take it back'
);
insert into public.quiet_days (day) values ('2026-12-06');

-- The second person.
set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';

select is_empty(
  $$ select 1 from public.entries $$,
  'nobody reads the entries of another person'
);
select results_eq(
  $$ select cents from public.account_balances $$,
  $$ values (500::bigint) $$,
  'nobody reads the balance of another person'
);
select is_empty(
  $$ select 1 from public.monthly_totals $$,
  'nobody reads the totals of another person'
);
select is_empty(
  $$ update public.entries set cents = 1 returning 1 $$,
  'nobody changes the entries of another person'
);
select is_empty(
  $$ delete from public.entries returning 1 $$,
  'nobody deletes the entries of another person'
);
select is_empty(
  $$ select 1 from public.categories where name = 'Meals' $$,
  'nobody reads the categories of another person'
);
select is_empty(
  $$ update public.categories set name = 'Changed' where name = 'Meals' returning 1 $$,
  'nobody changes the categories of another person'
);
select is_empty(
  $$ select 1 from public.quiet_days $$,
  'nobody reads the quiet days of another person'
);
select is_empty(
  $$ delete from public.quiet_days returning 1 $$,
  'or deletes them'
);
select throws_ok(
  $$ insert into public.entries (owner_id, kind, cents, happened_on, account_id)
     values ('aaaaaaaa-0000-0000-0000-000000000000', 'expense', 1, '2026-12-05', 'aaaaaaaa-0000-0000-0000-000000000001') $$,
  '42501', null,
  'nobody adds an entry for another person'
);

-- Someone who is not logged in.
set local role anon;
set local request.jwt.claims = '{}';

select throws_ok(
  $$ select 1 from public.entries $$, '42501', null,
  'nobody reads entries without logging in'
);
select throws_ok(
  $$ select 1 from public.categories $$, '42501', null,
  'nobody reads categories without logging in'
);
select throws_ok(
  $$ select 1 from public.account_balances $$, '42501', null,
  'nobody reads balances without logging in'
);
select throws_ok(
  $$ select 1 from public.monthly_totals $$, '42501', null,
  'nobody reads totals without logging in'
);

reset role;
delete from auth.users where id = 'aaaaaaaa-0000-0000-0000-000000000000';
select is(
  (select count(*) from public.entries where owner_id = 'aaaaaaaa-0000-0000-0000-000000000000')
  + (select count(*) from public.categories where owner_id = 'aaaaaaaa-0000-0000-0000-000000000000')
  + (select count(*) from public.quiet_days where owner_id = 'aaaaaaaa-0000-0000-0000-000000000000'),
  0::bigint,
  'everything goes away with its owner'
);

select * from finish();
rollback;
