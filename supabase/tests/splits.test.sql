-- Money rules 2, 3, 5 and 6, with an expense shared with other people.
begin;

create extension if not exists pgtap with schema extensions;
select plan(28);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');
insert into public.accounts (id, owner_id, name, kind, starting_cents) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000000', 'Bank', 'bank', 10000);
insert into public.people (id, owner_id, name) values
  ('aaaaaaaa-0000-0000-0000-00000000000a', 'aaaaaaaa-0000-0000-0000-000000000000', 'One'),
  ('aaaaaaaa-0000-0000-0000-00000000000b', 'aaaaaaaa-0000-0000-0000-000000000000', 'Two');

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';

create temporary table saved (name text, id uuid);

insert into saved select 'dinner', public.save_entry(
  'expense', 1000, '2026-12-05', in_account => 'aaaaaaaa-0000-0000-0000-000000000001',
  split_by => 'parts', own_parts => 1,
  shares => '[{"person": "aaaaaaaa-0000-0000-0000-00000000000a", "value": 1},
              {"person": "aaaaaaaa-0000-0000-0000-00000000000b", "value": 1}]'
);
select results_eq(
  $$ select cents from public.splits $$, $$ values (333::bigint), (333) $$,
  'rule 5: each of the others pays a part rounded down'
);
select results_eq(
  $$ select cents - others_cents from public.entries $$, $$ values (334::bigint) $$,
  'rule 5: the extra cent is yours'
);
select results_eq(
  $$ select cents from public.account_balances $$, $$ values (9000::bigint) $$,
  'rule 2: the balance uses the full amount'
);
select results_eq(
  $$ select cents from public.monthly_totals $$, $$ values (334::bigint) $$,
  'rule 2: spending uses only your share'
);
select results_eq(
  $$ select spent_cents from public.total_entries() $$, $$ values (334::bigint) $$,
  'rule 2: also in a search'
);
select results_eq(
  $$ select cents from public.person_balances $$, $$ values (333::bigint), (333) $$,
  'the others owe you their parts'
);
select lives_ok(
  $$ select public.check_balance('aaaaaaaa-0000-0000-0000-000000000001', '2026-12-05', 9000, 0, '') $$,
  'a balance check compares with the full amount'
);

-- Someone pays back.
select lives_ok(
  $$ select public.save_entry('payback_in', 333, '2026-12-06',
     in_account => 'aaaaaaaa-0000-0000-0000-000000000001', in_person => 'aaaaaaaa-0000-0000-0000-00000000000a') $$,
  'people save a payback'
);
select results_eq(
  $$ select cents from public.person_balances where person_id = 'aaaaaaaa-0000-0000-0000-00000000000a' $$,
  $$ values (0::bigint) $$,
  'rule 3: a payback clears the debt'
);
select results_eq(
  $$ select cents from public.account_balances $$, $$ values (9333::bigint) $$,
  'rule 3: it arrives in the account'
);
select results_eq(
  $$ select received_cents, spent_cents from public.total_entries() $$, $$ values (0::bigint, 334::bigint) $$,
  'rule 3: it is never income'
);

-- Someone else pays.
insert into saved select 'taxi', public.save_entry(
  'expense', 1500, '2026-12-07', in_person => 'aaaaaaaa-0000-0000-0000-00000000000a',
  split_by => 'exact', shares => '[{"person": "aaaaaaaa-0000-0000-0000-00000000000a", "value": 1000}]'
);
select results_eq(
  $$ select cents from public.account_balances $$, $$ values (9333::bigint) $$,
  'rule 3: when someone else paid, no account changes'
);
select results_eq(
  $$ select spent_cents from public.total_entries() $$, $$ values (834::bigint) $$,
  'rule 3: and only your share counts'
);
select results_eq(
  $$ select cents from public.person_balances where person_id = 'aaaaaaaa-0000-0000-0000-00000000000a' $$,
  $$ values (-500::bigint) $$,
  'you owe your share to who paid'
);
select public.save_entry('payback_out', 500, '2026-12-08',
  in_account => 'aaaaaaaa-0000-0000-0000-000000000001', in_person => 'aaaaaaaa-0000-0000-0000-00000000000a');
select results_eq(
  $$ select balances.cents, totals.spent_cents from public.account_balances as balances, public.total_entries() as totals $$,
  $$ values (8833::bigint, 834::bigint) $$,
  'rule 3: paying it back leaves the account and is not spent again'
);

-- Changing an entry, all or nothing.
select throws_ok(
  $$ select public.save_entry('expense', 100, '2026-12-05', in_id => (select id from saved where name = 'dinner'),
     in_account => 'aaaaaaaa-0000-0000-0000-000000000001', split_by => 'exact',
     shares => '[{"person": "aaaaaaaa-0000-0000-0000-00000000000a", "value": 101}]') $$,
  '23514', null,
  'the parts never pass the total'
);
select results_eq(
  $$ select cents, others_cents from public.entries where id = (select id from saved where name = 'dinner') $$,
  $$ values (1000::bigint, 666::bigint) $$,
  'rule 6: a save that fails changes nothing'
);
select public.save_entry('income', 100, '2026-12-05', in_id => (select id from saved where name = 'dinner'),
  in_account => 'aaaaaaaa-0000-0000-0000-000000000001');
select results_eq(
  $$ select others_cents from public.entries where id = (select id from saved where name = 'dinner') $$,
  $$ values (0::bigint) $$,
  'a split goes away when it is no longer an expense'
);
select throws_ok(
  $$ update public.entries set others_cents = 1 $$, '42501', null,
  'nobody writes the sum of the parts by hand'
);
select throws_ok(
  $$ insert into public.splits (entry_id, person_id, cents)
     select id, 'aaaaaaaa-0000-0000-0000-00000000000a', 1 from saved where name = 'dinner' $$,
  '23514', null,
  'only an expense is split'
);
select throws_ok(
  $$ insert into public.entries (kind, cents, happened_on) values ('expense', 100, '2026-12-05') $$,
  '23514', null,
  'an expense needs an account or who paid it'
);
select throws_ok(
  $$ select public.save_entry('payback_in', 1, '2026-12-05', in_account => 'aaaaaaaa-0000-0000-0000-000000000001') $$,
  '23514', null,
  'a payback needs a person'
);
delete from public.entries;
select is_empty($$ select 1 from public.splits $$, 'the parts go away with their expense');

-- The second person.
set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
select is_empty(
  $$ select 1 from public.people union all select 1 from public.person_balances $$,
  'nobody reads the people of another person'
);
select is_empty(
  $$ update public.people set name = 'Changed' returning 1 $$,
  'nobody changes the people of another person'
);
select throws_ok(
  $$ select public.save_entry('expense', 100, '2026-12-05', in_person => 'aaaaaaaa-0000-0000-0000-00000000000a') $$,
  '23503', null,
  'nobody uses the people of another person'
);

set local role anon;
set local request.jwt.claims = '{}';
select throws_ok($$ select 1 from public.people $$, '42501', null, 'nobody reads people without logging in');
select throws_ok($$ select 1 from public.splits $$, '42501', null, 'nobody reads splits without logging in');

select * from finish();
rollback;
