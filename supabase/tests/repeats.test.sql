-- Payments that repeat: their dates, and confirming them only once.
begin;

create extension if not exists pgtap with schema extensions;
select plan(25);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');
insert into public.accounts (id, owner_id, name, kind, starting_cents) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000000', 'Bank', 'bank', 10000);
insert into public.repeats (id, owner_id, kind, name, cents, account_id, every, starts_on, next_on) values
  ('aaaaaaaa-0000-0000-0000-0000000000d1', 'aaaaaaaa-0000-0000-0000-000000000000',
   'expense', 'Gym', 2990, 'aaaaaaaa-0000-0000-0000-000000000001', 'month', '2027-01-31', '2027-01-31');

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';

select results_eq(
  $$ select * from public.repeat_dates('2027-01-31', 'month', '2027-05-31') $$,
  $$ values ('2027-01-31'::date), ('2027-02-28'), ('2027-03-31'), ('2027-04-30'), ('2027-05-31') $$,
  'a payment of the 31st uses the last day of a short month, and then goes back'
);
select results_eq(
  $$ select * from public.repeat_dates('2027-12-30', 'month', '2028-03-01') $$,
  $$ values ('2027-12-30'::date), ('2028-01-30'), ('2028-02-29') $$,
  'also in a leap year'
);
select results_eq(
  $$ select * from public.repeat_dates('2028-02-29', 'year', '2032-12-31') $$,
  $$ values ('2028-02-29'::date), ('2029-02-28'), ('2030-02-28'), ('2031-02-28'), ('2032-02-29') $$,
  'a yearly payment of 29 February'
);
select results_eq(
  $$ select * from public.repeat_dates('2026-12-24', 'week', '2027-01-07') $$,
  $$ values ('2026-12-24'::date), ('2026-12-31'), ('2027-01-07') $$,
  'every week, over a new year'
);
select is_empty(
  $$ select * from public.repeat_dates('2027-01-31', 'month', '2027-01-30') $$,
  'nothing before it starts'
);
select results_eq(
  $$ select day from public.coming_repeats('2027-02-01', '2027-03-31') $$,
  $$ values ('2027-02-28'::date), ('2027-03-31') $$,
  'what is still to come'
);

select lives_ok(
  $$ select public.confirm_repeat('aaaaaaaa-0000-0000-0000-0000000000d1', '2027-01-31', 3100,
    '2027-02-01', 'aaaaaaaa-0000-0000-0000-000000000001') $$,
  'a payment is confirmed, with another amount and day'
);
select results_eq(
  $$ select kind, cents, happened_on, note from public.entries $$,
  $$ values ('expense', 3100::bigint, '2027-02-01'::date, 'Gym') $$,
  'and is in the entries'
);
select results_eq(
  $$ select next_on, cents from public.repeats $$, $$ values ('2027-02-28'::date, 2990::bigint) $$,
  'it moves to its next date, and keeps its own amount'
);
select throws_ok(
  $$ select public.confirm_repeat('aaaaaaaa-0000-0000-0000-0000000000d1', '2027-01-31', 3100,
    '2027-02-01', 'aaaaaaaa-0000-0000-0000-000000000001') $$,
  'PT409', null, 'confirming it twice is refused'
);
select results_eq(
  $$ select count(*) from public.entries $$, $$ values (1::bigint) $$,
  'and never makes two entries'
);
select throws_ok(
  $$ select public.confirm_repeat('aaaaaaaa-0000-0000-0000-0000000000d1', '2027-02-28', 0,
    '2027-02-28', 'aaaaaaaa-0000-0000-0000-000000000001') $$,
  '23514', null, 'an amount that is not right is refused'
);
select results_eq(
  $$ select next_on from public.repeats $$, $$ values ('2027-02-28'::date) $$,
  'and then the date stays too'
);
select public.skip_repeat('aaaaaaaa-0000-0000-0000-0000000000d1', '2027-02-28');
select results_eq(
  $$ select next_on, (select count(*) from public.entries) from public.repeats $$,
  $$ values ('2027-03-31'::date, 1::bigint) $$,
  'skipping once moves the date back to the 31st and saves nothing'
);
select throws_ok(
  $$ select public.unskip_repeat('aaaaaaaa-0000-0000-0000-0000000000d1', '2027-01-31') $$,
  'PT409', null, 'a date before the last one never comes back'
);
select throws_ok(
  $$ select public.unskip_repeat('aaaaaaaa-0000-0000-0000-0000000000d1', '2027-03-01') $$,
  'PT409', null, 'or a date that the repeat does not have'
);
select public.unskip_repeat('aaaaaaaa-0000-0000-0000-0000000000d1', '2027-02-28');
select results_eq(
  $$ select next_on from public.repeats $$, $$ values ('2027-02-28'::date) $$,
  'the last one that was skipped does'
);
select public.skip_repeat('aaaaaaaa-0000-0000-0000-0000000000d1', '2027-02-28');
select results_eq(
  $$ select next_on from public.repeats $$, $$ values ('2027-03-31'::date) $$,
  'and can be skipped again'
);
select throws_ok(
  $$ insert into public.repeats (kind, is_subscription, name, cents, account_id, every, starts_on, next_on)
     values ('income', true, 'Pay', 100, 'aaaaaaaa-0000-0000-0000-000000000001', 'month', '2027-01-01', '2027-01-01') $$,
  '23514', null, 'income is not a subscription'
);

-- Someone else.
set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
select is_empty($$ select * from public.repeats $$, 'a second user sees no repeats');
select is_empty(
  $$ select * from public.coming_repeats('2027-01-01', '2028-01-01') $$, 'or their dates'
);
select throws_ok(
  $$ select public.skip_repeat('aaaaaaaa-0000-0000-0000-0000000000d1', '2027-03-31') $$,
  'PT404', null, 'or skips one'
);
select throws_ok(
  $$ select public.unskip_repeat('aaaaaaaa-0000-0000-0000-0000000000d1', '2027-02-28') $$,
  'PT409', null, 'or moves one back'
);
select is_empty($$ delete from public.repeats returning 1 $$, 'or deletes one');
select throws_ok(
  $$ insert into public.repeats (kind, name, cents, account_id, every, starts_on, next_on)
     values ('expense', 'Mine', 100, 'aaaaaaaa-0000-0000-0000-000000000001', 'month', '2027-01-01', '2027-01-01') $$,
  '23503', null, 'or uses their account'
);

select * from finish();
rollback;
