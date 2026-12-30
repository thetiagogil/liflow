-- The month, its days and Movimentos always tell the same numbers.
begin;

create extension if not exists pgtap with schema extensions;
select plan(4);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');
insert into public.accounts (id, owner_id, name, kind) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000000', 'Bank', 'bank'),
  ('aaaaaaaa-0000-0000-0000-000000000002', 'aaaaaaaa-0000-0000-0000-000000000000', 'Fund', 'investment');
insert into public.people (id, owner_id, name) values
  ('aaaaaaaa-0000-0000-0000-00000000000a', 'aaaaaaaa-0000-0000-0000-000000000000', 'One');

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';

select public.save_entry('expense', 3001, '2026-12-01', in_account => 'aaaaaaaa-0000-0000-0000-000000000001',
  split_by => 'parts', own_parts => 1,
  shares => '[{"person": "aaaaaaaa-0000-0000-0000-00000000000a", "value": 1}]');
select public.save_entry('expense', 499, '2026-12-01', in_account => 'aaaaaaaa-0000-0000-0000-000000000001');
select public.save_entry('expense', 1000, '2026-12-31', in_account => 'aaaaaaaa-0000-0000-0000-000000000001');
select public.save_entry('expense', 7000, '2027-01-01', in_account => 'aaaaaaaa-0000-0000-0000-000000000001');
select public.save_entry('income', 90000, '2026-12-01', in_account => 'aaaaaaaa-0000-0000-0000-000000000001');
select public.save_entry('transfer', 500, '2026-12-02', in_account => 'aaaaaaaa-0000-0000-0000-000000000001',
  in_to_account => 'aaaaaaaa-0000-0000-0000-000000000002');
select public.save_entry('loss', 300, '2026-12-04', in_account => 'aaaaaaaa-0000-0000-0000-000000000002');

select results_eq(
  $$ select day, cents from public.daily_spending where day < '2027-01-01' order by day $$,
  $$ values ('2026-12-01'::date, 2000::bigint), ('2026-12-31', 1000) $$,
  'each day has only what was spent, and only your share'
);
select results_eq(
  $$ select spent_cents, received_cents
     from public.total_entries(first_day => '2026-12-01', last_day => '2026-12-31') $$,
  $$ select
       sum(cents) filter (where kind = 'expense')::bigint,
       sum(cents) filter (where kind = 'income')::bigint
     from public.monthly_totals where month = '2026-12-01' $$,
  'the month and Movimentos have the same numbers'
);
select results_eq(
  $$ select sum(cents)::bigint from public.daily_spending where day between '2026-12-01' and '2026-12-31' $$,
  $$ select sum(cents)::bigint from public.monthly_totals where month = '2026-12-01' and kind = 'expense' $$,
  'and so do the days of the month'
);

set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
select is_empty($$ select * from public.daily_spending $$, 'a second user sees nothing');

select * from finish();
rollback;
