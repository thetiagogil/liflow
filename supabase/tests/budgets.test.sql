-- The monthly limits, and what counts for them and for what is left to spend.
begin;

create extension if not exists pgtap with schema extensions;
select plan(9);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');
insert into public.accounts (id, owner_id, name, kind) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000000', 'Bank', 'bank'),
  ('aaaaaaaa-0000-0000-0000-000000000002', 'aaaaaaaa-0000-0000-0000-000000000000', 'Fund', 'investment');
insert into public.people (id, owner_id, name) values
  ('aaaaaaaa-0000-0000-0000-00000000000a', 'aaaaaaaa-0000-0000-0000-000000000000', 'One');
insert into public.categories (id, owner_id, kind, name) values
  ('aaaaaaaa-0000-0000-0000-0000000000c1', 'aaaaaaaa-0000-0000-0000-000000000000', 'expense', 'Food out'),
  ('aaaaaaaa-0000-0000-0000-0000000000c2', 'aaaaaaaa-0000-0000-0000-000000000000', 'income', 'Work');

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';

select lives_ok(
  $$ insert into public.budgets (category_id, cents) values ('aaaaaaaa-0000-0000-0000-0000000000c1', 15000) $$,
  'a category gets a limit'
);
select throws_ok(
  $$ insert into public.budgets (category_id, cents) values ('aaaaaaaa-0000-0000-0000-0000000000c1', 100) $$,
  '23505', null, 'and only one'
);
select throws_ok(
  $$ insert into public.budgets (category_id, cents) values ('aaaaaaaa-0000-0000-0000-0000000000c2', 100) $$,
  '23503', null, 'income has no limit'
);

-- One of each kind. Only the first two may count, and only the own share.
select public.save_entry('expense', 3001, '2026-12-01', in_account => 'aaaaaaaa-0000-0000-0000-000000000001',
  in_category => 'aaaaaaaa-0000-0000-0000-0000000000c1', split_by => 'parts', own_parts => 1,
  shares => '[{"person": "aaaaaaaa-0000-0000-0000-00000000000a", "value": 1}]');
select public.save_entry('income', 90000, '2026-12-01', in_account => 'aaaaaaaa-0000-0000-0000-000000000001');
select public.save_entry('transfer', 500, '2026-12-02', in_account => 'aaaaaaaa-0000-0000-0000-000000000001',
  in_to_account => 'aaaaaaaa-0000-0000-0000-000000000002');
select public.save_entry('gain', 700, '2026-12-03', in_account => 'aaaaaaaa-0000-0000-0000-000000000002');
select public.save_entry('loss', 300, '2026-12-04', in_account => 'aaaaaaaa-0000-0000-0000-000000000002');
select public.save_entry('payback_in', 1500, '2026-12-05', in_account => 'aaaaaaaa-0000-0000-0000-000000000001',
  in_person => 'aaaaaaaa-0000-0000-0000-00000000000a');
select public.save_entry('payback_out', 200, '2026-12-05', in_account => 'aaaaaaaa-0000-0000-0000-000000000001',
  in_person => 'aaaaaaaa-0000-0000-0000-00000000000a');

select results_eq(
  $$ select kind, cents from public.monthly_totals order by kind $$,
  $$ values ('expense', 1501::bigint), ('income', 90000) $$,
  'transfers, gains, losses and paybacks never count, and a split only your share'
);

set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
select is_empty($$ select * from public.budgets $$, 'a second user sees no limits');
select is_empty($$ update public.budgets set cents = 1 returning 1 $$, 'or changes one');
select is_empty($$ delete from public.budgets returning 1 $$, 'or deletes one');
select throws_ok(
  $$ insert into public.budgets (category_id, cents) values ('aaaaaaaa-0000-0000-0000-0000000000c1', 100) $$,
  '23503', null, 'or uses their category'
);
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';
select results_eq(
  $$ select cents from public.budgets $$, $$ values (15000::bigint) $$, 'the limit is untouched'
);

select * from finish();
rollback;
