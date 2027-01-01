-- Appointments and vaccines: only with a yes to their text, and for their owner.
begin;

create extension if not exists pgtap with schema extensions;
select plan(13);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';
insert into public.health_agreements (text_version, tracks) values (2, '{sleep}');
select throws_ok(
  $$ insert into public.appointments (day, name) values ('2027-01-14', 'Dentist') $$,
  '42501', null, 'the text before had no appointments'
);
select throws_ok(
  $$ insert into public.vaccines (day, name) values ('2027-01-14', 'Flu') $$, '42501', null, 'and no vaccines'
);
select public.renew_health_agreement(3::smallint);
select lives_ok(
  $$ insert into public.appointments (day, name) values ('2027-01-14', 'Dentist') $$, 'an appointment needs no hour'
);
select lives_ok(
  $$ insert into public.vaccines (day, name, next_on) values ('2026-10-01', 'Flu', '2027-10-01') $$,
  'a vaccine can have a next dose'
);
select throws_ok(
  $$ insert into public.vaccines (day, name, next_on) values ('2026-10-01', 'Flu', '2026-10-01') $$,
  '23514', null, 'which comes after it'
);
select lives_ok(
  $$ insert into public.goals (name, module, target_cents, target_on) values ('Run', 'fitness', 1, '2027-06-01') $$,
  'a goal can belong to fitness'
);
select throws_ok(
  $$ insert into public.goals (name, module, target_cents, target_on) values ('Run', 'body', 1, '2027-06-01') $$,
  '23514', null, 'and no longer to the old module'
);

set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
select is_empty($$ select 1 from public.appointments $$, 'a second user sees no appointments');
select is_empty($$ select 1 from public.vaccines $$, 'or vaccines');
select throws_ok(
  $$ insert into public.vaccines (owner_id, day, name)
     values ('aaaaaaaa-0000-0000-0000-000000000000', '2027-01-14', 'Flu') $$,
  '42501', null, 'or writes for another'
);
set local role anon;
select throws_ok($$ select 1 from public.appointments $$, '42501', null, 'without a login there is nothing');

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';
delete from public.health_agreements;
reset role;
select is_empty(
  $$ select 1 from public.appointments where owner_id = 'aaaaaaaa-0000-0000-0000-000000000000' $$,
  'taking back the yes deletes the appointments'
);
select is_empty(
  $$ select 1 from public.vaccines where owner_id = 'aaaaaaaa-0000-0000-0000-000000000000' $$, 'and the vaccines'
);

select * from finish();
rollback;
