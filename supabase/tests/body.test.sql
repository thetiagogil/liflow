-- Health data: only with a yes, and only for its owner.
begin;

create extension if not exists pgtap with schema extensions;
select plan(26);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';

select throws_ok(
  $$ insert into public.weights (day, grams) values ('2027-01-01', 78000) $$,
  '23503', null, 'without a yes, no weight is kept'
);
select throws_ok(
  $$ insert into public.pains (day, name, score) values ('2027-01-01', 'Back', 3) $$,
  '23503', null, 'and no pain'
);
select throws_ok(
  $$ insert into public.health_agreements (text_version, tracks) values (1, '{mood}') $$,
  '23514', null, 'only what the module knows can be tracked'
);
select throws_ok(
  $$ insert into public.health_agreements (text_version, tracks) values (1, '{}') $$,
  '23514', null, 'and at least one thing'
);
select lives_ok(
  $$ insert into public.health_agreements (text_version, tracks) values (1, '{weight,food}') $$, 'a person agrees'
);
select throws_ok(
  $$ update public.health_agreements set agreed_at = now() - interval '1 year' $$,
  '42501', null, 'the date of the yes never changes'
);
select lives_ok(
  $$ update public.health_agreements set tracks = '{weight,sleep,food,workouts,pains,medicines}' $$,
  'but what they track does'
);
select throws_ok(
  $$ update public.health_agreements set ask_on = '{weight-someday}' $$,
  '23514', null, 'a day to ask on is a day of the week'
);
select lives_ok(
  $$ update public.health_agreements set ask_on = '{weight-mon,workouts-sun}' $$,
  'and each thing has its own'
);

insert into public.weights (day, grams) values ('2027-01-01', 78000);
insert into public.nights (day, bed_at, woke_at, rested) values ('2027-01-01', '23:30', '07:00', 4);
insert into public.meals (day, meal, eaten) values ('2027-01-01', 'lunch', 'Soup');
insert into public.workouts (day, name, minutes) values ('2027-01-01', 'Run', 30);
insert into public.pains (day, name, score) values ('2027-01-01', 'Back', 3);
insert into public.medicines (day, name, taken_at) values ('2027-01-01', 'Vitamin', '09:00');

insert into public.weights (day, grams) values ('2027-01-01', 77900)
  on conflict (owner_id, day) do update set day = excluded.day, grams = excluded.grams;
select results_eq(
  $$ select grams from public.weights $$, $$ values (77900) $$, 'a day has one weight, the last one written'
);
select throws_ok(
  $$ insert into public.weights (day, grams) values ('2027-01-02', 780) $$,
  '23514', null, 'a weight that makes no sense is refused'
);
select throws_ok(
  $$ insert into public.nights (day) values ('2027-01-02') $$, '23514', null, 'and so is an empty night'
);
select throws_ok(
  $$ insert into public.pains (day, name, score) values ('2027-01-02', 'Back', 11) $$,
  '23514', null, 'and a pain above 10'
);

set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
select is_empty($$ select 1 from public.health_agreements $$, 'a second user sees no agreement');
select is_empty($$ select 1 from public.weights $$, 'or weights');
select is_empty($$ select 1 from public.nights $$, 'or nights');
select is_empty($$ select 1 from public.meals $$, 'or meals');
select is_empty($$ select 1 from public.workouts $$, 'or workouts');
select is_empty($$ select 1 from public.pains $$, 'or pains');
select is_empty($$ select 1 from public.medicines $$, 'or medicines');
select is_empty($$ update public.weights set grams = 50000 returning 1 $$, 'or changes one');
select is_empty($$ delete from public.health_agreements returning 1 $$, 'or takes back the yes of another');
select throws_ok(
  $$ insert into public.weights (owner_id, day, grams)
     values ('aaaaaaaa-0000-0000-0000-000000000000', '2027-01-03', 78000) $$,
  '42501', null, 'or writes for another'
);

set local role anon;
select throws_ok($$ select 1 from public.weights $$, '42501', null, 'without a login there is nothing');

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';
select lives_ok($$ delete from public.health_agreements $$, 'a person takes back the yes');
reset role;
select is_empty(
  $$ select 1 from (
       select owner_id from public.weights union all select owner_id from public.nights
       union all select owner_id from public.meals union all select owner_id from public.workouts
       union all select owner_id from public.pains union all select owner_id from public.medicines
     ) as rows where owner_id = 'aaaaaaaa-0000-0000-0000-000000000000' $$,
  'and all their health data goes with it'
);

select * from finish();
rollback;
