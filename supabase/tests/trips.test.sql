-- What a trip cost, and who owes what in it.
begin;

create extension if not exists pgtap with schema extensions;
select plan(18);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');
insert into public.accounts (id, owner_id, name, kind, starting_cents) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000000', 'Bank', 'bank', 10000),
  ('bbbbbbbb-0000-0000-0000-000000000001', 'bbbbbbbb-0000-0000-0000-000000000000', 'Theirs', 'bank', 0);
insert into public.people (id, owner_id, name) values
  ('aaaaaaaa-0000-0000-0000-00000000000a', 'aaaaaaaa-0000-0000-0000-000000000000', 'One');
insert into public.lists (id, owner_id, kind, name, happens_on, ends_on, budget_cents) values
  ('aaaaaaaa-0000-0000-0000-0000000000f1', 'aaaaaaaa-0000-0000-0000-000000000000',
   'trip', 'Coast', '2026-12-01', '2026-12-04', 20000);
insert into public.lists (id, owner_id, kind, name) values
  ('aaaaaaaa-0000-0000-0000-0000000000f2', 'aaaaaaaa-0000-0000-0000-000000000000', 'general', 'House');

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';

select throws_ok(
  $$ insert into public.lists (kind, name, happens_on) values ('trip', 'No end', '2026-12-01') $$,
  '23514', null, 'a trip needs its days'
);
select throws_ok(
  $$ insert into public.lists (kind, name, happens_on, ends_on) values ('trip', 'Back', '2026-12-04', '2026-12-01') $$,
  '23514', null, 'which end after they start'
);
select throws_ok(
  $$ insert into public.lists (kind, name, budget_cents) values ('general', 'Other', 100) $$,
  '23514', null, 'only a trip has a budget'
);
select results_eq(
  $$ select own_cents, full_cents from public.trip_totals $$, $$ values (0::bigint, 0::bigint) $$,
  'a new trip has cost nothing'
);

-- 90,01 paid by the owner, 30,00 paid by the other person, both split in two.
select public.save_entry('expense', 9001, '2026-12-01',
  in_account => 'aaaaaaaa-0000-0000-0000-000000000001',
  in_trip => 'aaaaaaaa-0000-0000-0000-0000000000f1', split_by => 'parts', own_parts => 1,
  shares => '[{"person": "aaaaaaaa-0000-0000-0000-00000000000a", "value": 1}]');
select public.save_entry('expense', 3000, '2026-12-02',
  in_person => 'aaaaaaaa-0000-0000-0000-00000000000a',
  in_trip => 'aaaaaaaa-0000-0000-0000-0000000000f1', split_by => 'parts', own_parts => 1,
  shares => '[{"person": "aaaaaaaa-0000-0000-0000-00000000000a", "value": 1}]');
-- Outside the trip.
select public.save_entry('expense', 1000, '2026-12-02',
  in_account => 'aaaaaaaa-0000-0000-0000-000000000001', split_by => 'exact',
  shares => '[{"person": "aaaaaaaa-0000-0000-0000-00000000000a", "value": 400}]');

select results_eq(
  $$ select own_cents, full_cents from public.trip_totals $$,
  $$ values (6001::bigint, 12001::bigint) $$,
  'the total of a trip is your share, with the full amount apart'
);
select results_eq(
  $$ select cents from public.trip_balances $$, $$ values (3000::bigint) $$,
  'what they owe in the trip counts both sides'
);
select results_eq(
  $$ select cents from public.person_balances $$, $$ values (3400::bigint) $$,
  'and everything they owe counts what is outside too'
);

select public.save_entry('payback_in', 1000, '2026-12-05',
  in_account => 'aaaaaaaa-0000-0000-0000-000000000001',
  in_person => 'aaaaaaaa-0000-0000-0000-00000000000a',
  in_trip => 'aaaaaaaa-0000-0000-0000-0000000000f1');
select results_eq(
  $$ select cents from public.trip_balances $$, $$ values (2000::bigint) $$,
  'a payback clears a part of the debt of the trip'
);
select results_eq(
  $$ select own_cents, full_cents from public.trip_totals $$,
  $$ values (6001::bigint, 12001::bigint) $$,
  'and changes nothing in what the trip cost'
);

select throws_ok(
  $$ select public.save_entry('income', 100, '2026-12-02',
    in_account => 'aaaaaaaa-0000-0000-0000-000000000001',
    in_trip => 'aaaaaaaa-0000-0000-0000-0000000000f1') $$,
  '23514', null, 'income is never of a trip'
);
select throws_ok(
  $$ select public.save_entry('expense', 100, '2026-12-02',
    in_account => 'aaaaaaaa-0000-0000-0000-000000000001',
    in_trip => 'aaaaaaaa-0000-0000-0000-0000000000f2') $$,
  '23503', null, 'another kind of list is not a trip'
);

-- Someone else.
set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
select is_empty($$ select * from public.trip_totals $$, 'a second user sees no trip');
select is_empty($$ select * from public.trip_balances $$, 'or who owes what in it');
select is_empty($$ select * from public.debt_moves $$, 'or any debt');
select throws_ok(
  $$ select public.save_entry('expense', 100, '2026-12-02',
    in_account => 'bbbbbbbb-0000-0000-0000-000000000001',
    in_trip => 'aaaaaaaa-0000-0000-0000-0000000000f1') $$,
  '23503', null, 'or puts an expense in it'
);

set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';
select lives_ok($$ delete from public.lists where kind = 'trip' $$, 'a trip can be deleted');
select results_eq(
  $$ select count(*), count(trip_id) from public.entries $$, $$ values (4::bigint, 0::bigint) $$,
  'and its expenses stay'
);
select results_eq(
  $$ select cents from public.person_balances $$, $$ values (2400::bigint) $$,
  'with the same debts'
);

select * from finish();
rollback;
