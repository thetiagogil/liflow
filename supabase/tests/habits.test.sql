-- Habits: ticked once a day, never ahead, and only by their owner.
begin;

create extension if not exists pgtap with schema extensions;
select plan(11);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');
insert into public.habits (id, owner_id, name, times) values
  ('aaaaaaaa-1111-0000-0000-000000000000', 'aaaaaaaa-0000-0000-0000-000000000000', 'Read', 3);

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';
select lives_ok($$ insert into public.habits (name, module, times) values ('Walk', 'fitness', 7) $$, 'a habit is added');
select throws_ok($$ insert into public.habits (name, times) values ('Walk', 8) $$, '23514', null, 'a week has 7 days');
select throws_ok($$ insert into public.habits (name, times) values ('Walk', 0) $$, '23514', null, 'never is no habit');
select lives_ok(
  $$ insert into public.habit_ticks (habit_id, day) values
     ('aaaaaaaa-1111-0000-0000-000000000000', '2026-11-30'), ('aaaaaaaa-1111-0000-0000-000000000000', '2026-12-06'),
     ('aaaaaaaa-1111-0000-0000-000000000000', '2026-12-07') $$,
  'days that passed can be ticked'
);
select throws_ok(
  $$ insert into public.habit_ticks (habit_id, day) values ('aaaaaaaa-1111-0000-0000-000000000000', '2026-12-07') $$,
  '23505', null, 'but only once'
);
select throws_ok(
  $$ insert into public.habit_ticks (habit_id, day)
     values ('aaaaaaaa-1111-0000-0000-000000000000', (now() at time zone 'Europe/Lisbon')::date + 1) $$,
  '42501', null, 'and tomorrow can not'
);
select results_eq(
  $$ select monday, done from public.habit_weeks order by monday $$,
  $$ values ('2026-11-30'::date, 2), ('2026-12-07'::date, 1) $$,
  'a week goes from Monday to Sunday'
);

set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
select is_empty(
  $$ select 1 from public.habits union all select 1 from public.habit_ticks union all select 1 from public.habit_weeks $$,
  'a second user sees nothing'
);
select throws_ok(
  $$ insert into public.habit_ticks (habit_id, day) values ('aaaaaaaa-1111-0000-0000-000000000000', '2026-12-08') $$,
  '23503', null, 'and ticks no habit of another'
);
set local role anon;
select throws_ok($$ select 1 from public.habits $$, '42501', null, 'without a login there is nothing');

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';
delete from public.habits;
select is_empty($$ select 1 from public.habit_ticks $$, 'a deleted habit takes its days with it');

select * from finish();
rollback;
