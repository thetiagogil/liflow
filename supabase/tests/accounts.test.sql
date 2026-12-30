-- Two people, and what the second one can do to the first one's account.
begin;

create extension if not exists pgtap with schema extensions;
select plan(13);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');

-- The first person.
set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';

select lives_ok(
  $$ insert into public.accounts (name, kind, starting_cents)
     values ('First', 'bank', 1050) $$,
  'people add an account'
);
select lives_ok(
  $$ update public.accounts set name = 'Main', is_archived = true $$,
  'people rename and archive their account'
);
select results_eq(
  $$ select name, kind, starting_cents, is_archived from public.accounts $$,
  $$ values ('Main'::text, 'bank'::text, 1050::bigint, true) $$,
  'people read their account, and only theirs'
);
select throws_ok(
  $$ insert into public.accounts (name, kind) values (' ', 'bank') $$,
  '23514', null,
  'an account needs a name'
);
select throws_ok(
  $$ insert into public.accounts (name, kind) values ('Other', 'unknown') $$,
  '23514', null,
  'a kind that does not exist is refused'
);
select throws_ok(
  $$ delete from public.accounts $$,
  '42501', null,
  'nobody deletes an account'
);

-- The second person.
set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';

select is_empty(
  $$ select 1 from public.accounts $$,
  'nobody reads the account of another person'
);
select is_empty(
  $$ update public.accounts set name = 'Changed' returning 1 $$,
  'nobody changes the account of another person'
);
select throws_ok(
  $$ insert into public.accounts (owner_id, name, kind)
     values ('aaaaaaaa-0000-0000-0000-000000000000', 'Other', 'bank') $$,
  '42501', null,
  'nobody adds an account for another person'
);

-- Someone who is not logged in.
set local role anon;
set local request.jwt.claims = '{}';

select throws_ok(
  $$ select 1 from public.accounts $$,
  '42501', null,
  'nobody reads accounts without logging in'
);
select throws_ok(
  $$ insert into public.accounts (name, kind) values ('Other', 'bank') $$,
  '42501', null,
  'nobody adds an account without logging in'
);

reset role;

select results_eq(
  $$ select name, starting_cents from public.accounts
     where owner_id = 'aaaaaaaa-0000-0000-0000-000000000000' $$,
  $$ values ('Main'::text, 1050::bigint) $$,
  'the first account is still as the first person left it'
);

delete from auth.users where id = 'aaaaaaaa-0000-0000-0000-000000000000';
select is_empty(
  $$ select 1 from public.accounts
     where owner_id = 'aaaaaaaa-0000-0000-0000-000000000000' $$,
  'the accounts go away with their owner'
);

select * from finish();
rollback;
