-- Money set aside for goals.
begin;

create extension if not exists pgtap with schema extensions;
select plan(22);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');
insert into public.goals (id, owner_id, name, target_cents, target_on) values
  ('aaaaaaaa-0000-0000-0000-0000000000b1', 'aaaaaaaa-0000-0000-0000-000000000000', 'House', 1000000, '2030-01-01');

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';

select results_eq(
  $$ select cents from public.goal_totals $$, $$ values (0::bigint) $$, 'a new goal has nothing'
);
select throws_ok(
  $$ insert into public.goal_moves (goal_id, cents, moved_on)
     values ('aaaaaaaa-0000-0000-0000-0000000000b1', -1, '2026-11-01') $$,
  '23514', null, 'so nothing can be taken back'
);
insert into public.goal_moves (goal_id, cents, moved_on) values
  ('aaaaaaaa-0000-0000-0000-0000000000b1', 20000, '2026-11-30'),
  ('aaaaaaaa-0000-0000-0000-0000000000b1', 10000, '2026-12-01');
select lives_ok(
  $$ insert into public.goal_moves (goal_id, cents, moved_on)
     values ('aaaaaaaa-0000-0000-0000-0000000000b1', -2500, '2026-12-02') $$,
  'money can be taken back'
);
select throws_ok(
  $$ insert into public.goal_moves (goal_id, cents, moved_on)
     values ('aaaaaaaa-0000-0000-0000-0000000000b1', -27501, '2026-12-02') $$,
  '23514', null, 'but never more than there is'
);
select results_eq(
  $$ select cents from public.goal_totals $$, $$ values (27500::bigint) $$, 'the goal adds it up'
);
select results_eq(
  $$ select month, cents from public.monthly_set_aside order by month $$,
  $$ values ('2026-11-01'::date, 20000::bigint), ('2026-12-01', 7500) $$,
  'and so does each month'
);
select throws_ok(
  $$ insert into public.goals (name, target_cents, target_on, module) values ('Run', 100, '2027-01-01', 'other') $$,
  '23514', null, 'a goal belongs to a module of the app, or to none'
);
select throws_ok(
  $$ insert into public.goals (name, kind, target_cents, target_on) values ('Read', 'number', 1200, '2027-12-31') $$,
  '23514', null, 'a number says what it counts'
);
select throws_ok(
  $$ insert into public.goals (name, kind, target_cents, target_on) values ('Marathon', 'done', 200, '2027-12-31') $$,
  '23514', null, 'a goal that is only done or not has no other amount'
);
reset role;
insert into public.goals (id, owner_id, name, kind, unit, target_cents, target_on) values
  ('aaaaaaaa-0000-0000-0000-0000000000b2', 'aaaaaaaa-0000-0000-0000-000000000000', 'Read', 'number', 'books', 1200, '2027-12-31'),
  ('aaaaaaaa-0000-0000-0000-0000000000b3', 'aaaaaaaa-0000-0000-0000-000000000000', 'Marathon', 'done', '', 100, '2027-12-31');
set local role authenticated;
select lives_ok(
  $$ insert into public.goal_moves (goal_id, cents, moved_on) values
     ('aaaaaaaa-0000-0000-0000-0000000000b2', 300, '2026-12-05'), ('aaaaaaaa-0000-0000-0000-0000000000b3', 100, '2026-12-05') $$,
  'books and a marathon can be added'
);
select throws_ok(
  $$ insert into public.goal_moves (goal_id, cents, moved_on)
     values ('aaaaaaaa-0000-0000-0000-0000000000b3', 100, '2026-12-06') $$,
  '23514', null, 'nothing is done twice'
);
select lives_ok(
  $$ insert into public.goal_moves (goal_id, cents, moved_on)
     values ('aaaaaaaa-0000-0000-0000-0000000000b3', -100, '2026-12-06') $$,
  'but it can be opened again'
);
select results_eq(
  $$ select cents from public.monthly_set_aside where month = '2026-12-01' $$,
  $$ values (7500::bigint) $$, 'books are not money set aside'
);
select throws_ok(
  $$ update public.goals set kind = 'money' $$, '42501', null, 'what a goal counts never changes'
);
select throws_ok(
  $$ update public.goal_moves set cents = 1 $$, '42501', null, 'the history never changes'
);

set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
select is_empty($$ select * from public.goals $$, 'a second user sees no goals');
select is_empty($$ select * from public.goal_moves $$, 'or what was set aside');
select is_empty($$ select * from public.monthly_set_aside $$, 'or its totals');
select is_empty($$ update public.goals set name = 'Mine' returning 1 $$, 'or changes one');
select is_empty($$ delete from public.goals returning 1 $$, 'or deletes one');
select throws_ok(
  $$ insert into public.goal_moves (goal_id, cents, moved_on)
     values ('aaaaaaaa-0000-0000-0000-0000000000b1', 100, '2026-12-02') $$,
  '23503', null, 'or adds to one'
);

set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';
delete from public.goals;
select is_empty($$ select * from public.goal_moves $$, 'a deleted goal takes its history with it');

select * from finish();
rollback;
