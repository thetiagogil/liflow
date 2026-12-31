-- The weekly plan: what is on each day, what was done, and only for its owner.
begin;

create extension if not exists pgtap with schema extensions;
select plan(31);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');

create function pg_temp.today() returns date language sql as
  $$ select (now() at time zone 'Europe/Lisbon')::date $$;
create function pg_temp.find(in_title text) returns uuid language sql as
  $$ select id from public.plan_items where title = in_title and ends_on is null $$;

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';

select throws_ok(
  $$ select public.save_plan_item(null, 'Walk', '{mon}', null) $$,
  '42501', null, 'without a yes there is no plan'
);
insert into public.health_agreements (text_version, tracks) values (1, '{weight,workouts}');
select throws_ok(
  $$ select public.save_plan_item(null, 'Walk', '{mon}', null) $$,
  '42501', null, 'nor with the text that did not have it'
);
select throws_ok(
  $$ update public.health_agreements set text_version = 2 $$, '42501', null, 'the text is not changed by hand'
);
select public.renew_health_agreement(2::smallint);
select public.renew_health_agreement(1::smallint);
select results_eq(
  $$ select text_version::int from public.health_agreements $$, $$ values (2) $$,
  'a new yes counts, and never goes back to an older text'
);

select throws_ok(
  $$ select public.save_plan_item(null, 'Walk', '{}', null) $$, '23514', null, 'a plan has at least one day'
);
select throws_ok(
  $$ select public.save_plan_item(null, 'Walk', '{someday}', null) $$, '23514', null, 'and it is a day of the week'
);
select public.save_plan_item(null, 'Gym', '{mon,tue,wed,thu,fri,sat,sun}', 45::smallint);
select public.save_plan_item(null, 'Water', '{mon,tue,wed,thu,fri,sat,sun}', null);
select is((select count(*)::int from public.plan_items), 2, 'things go in the plan');

-- A workout.
select public.tick_plan_item(pg_temp.find('Gym'), pg_temp.today(), true);
select public.tick_plan_item(pg_temp.find('Gym'), pg_temp.today(), true);
select results_eq(
  $$ select name, minutes::int, day from public.workouts $$, $$ values ('Gym', 45, pg_temp.today()) $$,
  'doing a workout logs it, once'
);
select public.tick_plan_item(pg_temp.find('Gym'), pg_temp.today(), false);
select is_empty($$ select 1 from public.workouts $$, 'taking it back deletes that workout');
select is_empty($$ select 1 from public.plan_ticks $$, 'and the tick');

select public.tick_plan_item(pg_temp.find('Gym'), pg_temp.today(), true);
select public.save_plan_item(pg_temp.find('Gym'), 'Gym', '{mon,tue,wed,thu,fri,sat,sun}', 60::smallint);
select results_eq(
  $$ select minutes::int from public.workouts $$, $$ values (60) $$, 'a change also counts for what was done today'
);
select public.tick_plan_item(pg_temp.find('Gym'), pg_temp.today(), false);
select is_empty($$ select 1 from public.workouts $$, 'and it can still be taken back');

select public.tick_plan_item(pg_temp.find('Gym'), pg_temp.today(), true);
update public.workouts set note = 'Legs';
select public.save_plan_item(pg_temp.find('Gym'), 'Gym', '{mon,tue,wed,thu,fri,sat,sun}', 45::smallint);
select results_eq($$ select minutes::int from public.workouts $$, $$ values (60) $$, 'one with a note is not changed');
select public.tick_plan_item(pg_temp.find('Gym'), pg_temp.today(), false);
select results_eq($$ select note from public.workouts $$, $$ values ('Legs') $$, 'a workout with a note stays');
select public.tick_plan_item(pg_temp.find('Gym'), pg_temp.today(), true);
select is((select count(*)::int from public.workouts), 1, 'and is used again, not logged twice');
delete from public.workouts;
select is_empty($$ select 1 from public.plan_ticks $$, 'without the workout, it was not done');

update public.health_agreements set tracks = '{weight}';
select public.tick_plan_item(pg_temp.find('Gym'), pg_temp.today(), true);
select is_empty($$ select 1 from public.workouts $$, 'nothing is logged for who does not log workouts');
select isnt_empty($$ select 1 from public.plan_ticks $$, 'but it is done');

-- Which days.
select throws_ok(
  $$ select public.tick_plan_item(pg_temp.find('Water'), pg_temp.today() + 1, true) $$,
  'P0002', null, 'a day still to come is not done'
);
select throws_ok(
  $$ select public.tick_plan_item(pg_temp.find('Water'), pg_temp.today() - 1, true) $$,
  'P0002', null, 'nor one from before the plan'
);

-- As if the plan had started a week ago.
reset role;
update public.plan_items set starts_on = pg_temp.today() - 7;
set local role authenticated;
select public.tick_plan_item(pg_temp.find('Water'), pg_temp.today() - 1, true);
select public.tick_plan_item(pg_temp.find('Water'), pg_temp.today(), true);
select public.save_plan_item(
  pg_temp.find('Water'), 'More water', array[lower(to_char(pg_temp.today(), 'Dy'))], null
);
select results_eq(
  $$ select title, ends_on from public.plan_items where title like '%ater' order by starts_on $$,
  $$ values ('Water', pg_temp.today() - 1), ('More water', null) $$,
  'a change counts from today, and the days before stay as they were'
);
select results_eq(
  $$ select title, day from public.plan_ticks join public.plan_items on id = item_id
     where title like '%ater' order by day $$,
  $$ values ('Water', pg_temp.today() - 1), ('More water', pg_temp.today()) $$,
  'also what was done'
);
select throws_ok(
  $$ select public.tick_plan_item(pg_temp.find('More water'), pg_temp.today() - 1, true) $$,
  'P0002', null, 'the new one is not on the days before'
);
select public.end_plan_item(pg_temp.find('More water'));
select is_empty($$ select 1 from public.plan_items where title = 'More water' $$, 'what started today goes away');
select public.end_plan_item(pg_temp.find('Gym'));
select results_eq(
  $$ select ends_on from public.plan_items where title = 'Gym' $$, $$ values (pg_temp.today() - 1) $$,
  'what is older stays on its days'
);
select throws_ok(
  $$ select public.save_plan_item((select id from public.plan_items where title = 'Gym'), 'Gym', '{mon}', null) $$,
  'P0002', null, 'and is not changed any more'
);

set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
select is_empty($$ select 1 from public.plan_items $$, 'a second user sees no plan');
select is_empty($$ select 1 from public.plan_ticks $$, 'or what was done');
select throws_ok(
  $$ insert into public.plan_items (owner_id, title, days, starts_on)
     values ('aaaaaaaa-0000-0000-0000-000000000000', 'Walk', '{mon}', '2027-01-01') $$,
  '42501', null, 'or writes for another'
);
set local role anon;
select throws_ok($$ select 1 from public.plan_items $$, '42501', null, 'without a login there is nothing');

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';
delete from public.health_agreements;
reset role;
select is_empty(
  $$ select 1 from public.plan_items where owner_id = 'aaaaaaaa-0000-0000-0000-000000000000' $$,
  'taking back the yes deletes the plan'
);

select * from finish();
rollback;
