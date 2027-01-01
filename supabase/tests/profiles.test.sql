-- Two people, and what the second one can do to the first one's profile.
begin;

create extension if not exists pgtap with schema extensions;
select plan(17);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');

select results_eq(
  $$ select name, language, modules from public.profiles
     where id = 'aaaaaaaa-0000-0000-0000-000000000000' $$,
  $$ values (''::text, 'pt-PT'::text, '{finance,fitness,health}'::text[]) $$,
  'a new account gets a profile'
);

-- The first person.
set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';

select lives_ok(
  $$ update public.profiles set name = 'First' $$,
  'people change their profile'
);
select results_eq(
  $$ select name from public.profiles $$,
  $$ values ('First'::text) $$,
  'people read their profile, and only theirs'
);
select throws_ok(
  $$ update public.profiles set modules = '{unknown}' $$,
  '23514', null,
  'a module that does not exist is refused'
);
select public.turn_module('fitness', false);
select public.turn_module('health', false);
select results_eq(
  $$ select modules from public.profiles $$, $$ values ('{finance}'::text[]) $$, 'a module is turned off'
);
select throws_ok(
  $$ select public.turn_module('finance', false) $$, '23514', null, 'but never the last one'
);
select public.turn_module('health', true);
select public.turn_module('health', true);
select results_eq(
  $$ select modules from public.profiles $$, $$ values ('{finance,health}'::text[]) $$, 'and it is on only once'
);

-- The second person.
set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';

select is_empty(
  $$ select 1 from public.profiles
     where id = 'aaaaaaaa-0000-0000-0000-000000000000' $$,
  'nobody reads the profile of another person'
);
select is_empty(
  $$ update public.profiles set name = 'Changed'
     where id = 'aaaaaaaa-0000-0000-0000-000000000000' returning 1 $$,
  'nobody changes the profile of another person'
);
select throws_ok(
  $$ update public.profiles set id = 'aaaaaaaa-0000-0000-0000-000000000000' $$,
  '42501', null,
  'nobody moves their profile to another account'
);
select throws_ok(
  $$ delete from public.profiles $$,
  '42501', null,
  'nobody deletes a profile'
);
select throws_ok(
  $$ insert into public.profiles (id) values (gen_random_uuid()) $$,
  '42501', null,
  'nobody adds a profile'
);

select results_eq(
  $$ select modules from public.profiles $$, $$ values ('{finance,fitness,health}'::text[]) $$,
  'and what the first one turned off is on for the second'
);

-- Someone who is not logged in.
set local role anon;
set local request.jwt.claims = '{}';

select throws_ok(
  $$ select 1 from public.profiles $$,
  '42501', null,
  'nobody reads profiles without logging in'
);
select throws_ok(
  $$ update public.profiles set name = 'Changed' $$,
  '42501', null,
  'nobody changes profiles without logging in'
);

reset role;

select is(
  (select name from public.profiles
   where id = 'aaaaaaaa-0000-0000-0000-000000000000'),
  'First',
  'the first profile is still as the first person left it'
);

delete from auth.users where id = 'aaaaaaaa-0000-0000-0000-000000000000';
select is_empty(
  $$ select 1 from public.profiles
     where id = 'aaaaaaaa-0000-0000-0000-000000000000' $$,
  'the profile goes away with the account'
);

select * from finish();
rollback;
