-- What a payback settles: the oldest debts first, in a trip or not.
begin;

create extension if not exists pgtap with schema extensions;
select plan(12);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');
insert into public.accounts (id, owner_id, name, kind) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000000', 'Bank', 'bank');
insert into public.people (id, owner_id, name) values
  ('aaaaaaaa-0000-0000-0000-00000000000a', 'aaaaaaaa-0000-0000-0000-000000000000', 'One');
insert into public.lists (id, owner_id, kind, name, happens_on, ends_on) values
  ('aaaaaaaa-0000-0000-0000-0000000000f1', 'aaaaaaaa-0000-0000-0000-000000000000', 'trip', 'Coast', '2026-12-01', '2026-12-04'),
  ('aaaaaaaa-0000-0000-0000-0000000000f2', 'aaaaaaaa-0000-0000-0000-000000000000', 'trip', 'Hills', '2026-12-10', '2026-12-12');

-- They owe this much, or the owner does when `theirs` is true.
create function pg_temp.owe(amount bigint, day date, trip text default null, theirs boolean default false)
returns void language sql as $$
  select public.save_entry('expense', amount, day,
    in_account => case when not theirs then 'aaaaaaaa-0000-0000-0000-000000000001'::uuid end,
    in_person => case when theirs then 'aaaaaaaa-0000-0000-0000-00000000000a'::uuid end,
    in_trip => ('aaaaaaaa-0000-0000-0000-0000000000' || trip)::uuid, split_by => 'exact',
    shares => jsonb_build_array(jsonb_build_object(
      'person', 'aaaaaaaa-0000-0000-0000-00000000000a', 'value', case when theirs then 0 else amount end)));
$$;
create function pg_temp.pay(kind text, amount bigint, day date, trip text default null)
returns void language sql as $$
  select public.save_entry(kind, amount, day, in_account => 'aaaaaaaa-0000-0000-0000-000000000001',
    in_person => 'aaaaaaaa-0000-0000-0000-00000000000a',
    in_trip => ('aaaaaaaa-0000-0000-0000-0000000000' || trip)::uuid);
$$;
create function pg_temp.in_trip(trip text) returns bigint language sql as $$
  select cents from public.trip_balances where trip_id = ('aaaaaaaa-0000-0000-0000-0000000000' || trip)::uuid;
$$;

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';

select pg_temp.owe(3000, '2026-12-01', 'f1');
select pg_temp.pay('payback_in', 3000, '2026-12-05');
select is(pg_temp.in_trip('f1'), 0::bigint, 'a debt paid back outside the trip is settled in the trip');

select pg_temp.owe(1000, '2026-12-10');
select pg_temp.owe(2000, '2026-12-11', 'f2');
select pg_temp.pay('payback_in', 1500, '2026-12-12');
select is(pg_temp.in_trip('f2'), 1500::bigint, 'the oldest debt goes first, and the rest covers the next');
select pg_temp.owe(500, '2026-12-13');
select pg_temp.pay('payback_in', 300, '2026-12-14', 'f2');
select is(pg_temp.in_trip('f2'), 1200::bigint, 'a payback in a trip covers that trip');

-- Each one owes the other: 1200 in the trip and 500 outside, less 600.
select pg_temp.owe(600, '2026-12-15', theirs => true);
select is(pg_temp.in_trip('f2'), 1200::bigint, 'a debt the other way changes nothing by itself');
select pg_temp.pay('payback_in', 100, '2026-12-16');
select is(pg_temp.in_trip('f2'), 1100::bigint, 'and a payback covers only what they owe');
select results_eq(
  $$ select sum(cents)::bigint from public.open_debts() $$,
  $$ select cents from public.person_balances $$,
  'what is open adds up to the balance of the person'
);
select pg_temp.pay('payback_in', 1000, '2026-12-17');
select is((select cents from public.person_balances), 0::bigint, 'the two are even');
select is_empty($$ select * from public.open_debts() where cents <> 0 $$, 'so nothing is open anywhere');

-- Paid before the debt.
select pg_temp.pay('payback_in', 700, '2026-12-18');
select pg_temp.owe(1000, '2026-12-19', 'f2');
select is(pg_temp.in_trip('f2'), 300::bigint, 'what was paid too early counts for the next debt');
-- The owner owes and pays.
select pg_temp.pay('payback_in', 300, '2026-12-20');
select pg_temp.owe(800, '2026-12-21', 'f1', theirs => true);
select pg_temp.pay('payback_out', 300, '2026-12-22');
select is(pg_temp.in_trip('f1'), -500::bigint, 'the same goes for what the owner pays back');
select results_eq(
  $$ select sum(cents)::bigint from public.open_debts() $$,
  $$ select cents from public.person_balances $$,
  'and it still adds up'
);

set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
select is_empty($$ select * from public.open_debts() $$, 'a second user sees no debt');

select * from finish();
rollback;
