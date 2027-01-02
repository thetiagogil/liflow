-- What the app saved or deleted comes back, whole and only to its owner.
begin;

create extension if not exists pgtap with schema extensions;
select plan(22);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');
insert into public.accounts (id, owner_id, name, kind, starting_cents) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000000', 'Bank', 'bank', 10000);
insert into public.people (id, owner_id, name) values
  ('aaaaaaaa-0000-0000-0000-00000000000a', 'aaaaaaaa-0000-0000-0000-000000000000', 'One');
insert into public.entries (id, owner_id, kind, cents, happened_on, account_id) values
  ('aaaaaaaa-0000-0000-0000-0000000000c1', 'aaaaaaaa-0000-0000-0000-000000000000',
   'expense', 3000, '2026-12-01', 'aaaaaaaa-0000-0000-0000-000000000001');
insert into public.splits (entry_id, person_id, owner_id, cents) values
  ('aaaaaaaa-0000-0000-0000-0000000000c1', 'aaaaaaaa-0000-0000-0000-00000000000a',
   'aaaaaaaa-0000-0000-0000-000000000000', 2000);
insert into public.lists (id, owner_id, kind, year) values
  ('aaaaaaaa-0000-0000-0000-0000000000f1', 'aaaaaaaa-0000-0000-0000-000000000000', 'gifts', 2026);
insert into public.list_items (owner_id, list_id, name, is_done, entry_id) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'aaaaaaaa-0000-0000-0000-0000000000f1',
   'Book', true, 'aaaaaaaa-0000-0000-0000-0000000000c1');
insert into public.health_agreements (owner_id, text_version, tracks) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 1, '{pains}');

select is_empty(
  $$ select tables.relname from pg_class as tables
     join pg_attribute as columns on columns.attrelid = tables.oid and columns.attname = 'owner_id'
     where tables.relnamespace = 'public'::regnamespace and tables.relkind = 'r'
       -- The key of an assistant is never kept in a second place.
       and tables.relname <> 'assistant_keys'
       and not exists (select 1 from pg_trigger where tgrelid = tables.oid and tgname = 'keep_change') $$,
  'every table can be undone'
);

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';

-- Everything as it is now, to compare with later.
create temporary table before as
select
  (select jsonb_agg(to_jsonb(entries) order by id) from public.entries) as entries,
  (select jsonb_agg(to_jsonb(splits)) from public.splits) as splits,
  (select jsonb_agg(to_jsonb(list_items)) from public.list_items) as items;
create function pg_temp.is_as_before() returns boolean language sql as $$
  select (entries, splits, items) = (
    (select jsonb_agg(to_jsonb(now) order by id) from public.entries as now),
    (select jsonb_agg(to_jsonb(now)) from public.splits as now),
    (select jsonb_agg(to_jsonb(now)) from public.list_items as now)
  )
  from before;
$$;

-- Without the name of a request, nothing is kept.
insert into public.goals (name, target_cents, target_on) values ('House', 100, '2030-01-01');
set local role postgres;
select is_empty($$ select 1 from undo.changes $$, 'a request without a name keeps nothing');
set local role authenticated;

-- A delete, with its splits and the gift it paid.
set local request.headers = '{"x-undo": "00000000-0000-4000-8000-000000000001"}';
delete from public.entries;
set local request.headers = '{}';
select is_empty($$ select 1 from public.splits $$, 'an entry goes with its splits');
set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
select throws_ok(
  $$ select public.undo_change('00000000-0000-4000-8000-000000000001') $$,
  'PT409', null, 'nobody undoes what another person did'
);
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';
select lives_ok($$ select public.undo_change('00000000-0000-4000-8000-000000000001') $$, 'the owner does');
select ok(pg_temp.is_as_before(), 'and all of it is back');
select throws_ok(
  $$ select public.undo_change('00000000-0000-4000-8000-000000000001') $$,
  'PT409', null, 'only once'
);

-- A change to an entry, to less than what the other person paid.
set local request.headers = '{"x-undo": "00000000-0000-4000-8000-000000000002"}';
select lives_ok(
  $$ select public.save_entry(
       in_id => 'aaaaaaaa-0000-0000-0000-0000000000c1', in_kind => 'expense', in_cents => 1000,
       in_day => '2026-12-02', in_note => 'Less', in_account => 'aaaaaaaa-0000-0000-0000-000000000001',
       split_by => 'parts', own_parts => 1,
       shares => '[{"person": "aaaaaaaa-0000-0000-0000-00000000000a", "value": 1}]') $$,
  'an entry is changed'
);
set local request.headers = '{}';
select ok(not pg_temp.is_as_before(), 'with its splits');
select lives_ok($$ select public.undo_change('00000000-0000-4000-8000-000000000002') $$, 'it is undone');
select ok(pg_temp.is_as_before(), 'and it is as before');

-- Something new.
set local request.headers = '{"x-undo": "00000000-0000-4000-8000-000000000003"}';
insert into public.accounts (name, kind) values ('Wallet', 'cash');
set local request.headers = '{}';
select lives_ok($$ select public.undo_change('00000000-0000-4000-8000-000000000003') $$, 'a new account goes away');
select results_eq($$ select name from public.accounts $$, $$ values ('Bank') $$, 'and the others stay');

-- It changed again, from another device.
set local request.headers = '{"x-undo": "00000000-0000-4000-8000-000000000004"}';
update public.accounts set name = 'Second';
set local request.headers = '{}';
update public.accounts set name = 'Third';
select throws_ok(
  $$ select public.undo_change('00000000-0000-4000-8000-000000000004') $$,
  'PT409', null, 'what changed since then is not written over'
);
select results_eq($$ select name from public.accounts $$, $$ values ('Third') $$, 'and keeps the newest');

-- Only the last one.
set local request.headers = '{"x-undo": "00000000-0000-4000-8000-000000000005"}';
insert into public.pains (day, name, score) values ('2026-12-01', 'Back', 3);
set local request.headers = '{}';
select throws_ok(
  $$ select public.undo_change('00000000-0000-4000-8000-000000000004') $$,
  'PT409', null, 'an older one is forgotten'
);
set local role postgres;
select results_eq(
  $$ select distinct request_id from undo.changes $$,
  $$ values ('00000000-0000-4000-8000-000000000005'::uuid) $$, 'and not kept'
);
update undo.changes set happened_at = now() - interval '2 hours';
set local role authenticated;
select throws_ok(
  $$ select public.undo_change('00000000-0000-4000-8000-000000000005') $$,
  'PT409', null, 'after an hour it is too late'
);

-- The agreement takes everything with it.
delete from public.health_agreements;
set local role postgres;
select is_empty($$ select 1 from undo.changes $$, 'no health data is left after the agreement');

set local role authenticated;
select throws_ok($$ select 1 from undo.changes $$, '42501', null, 'nobody reads what is kept');
select throws_ok($$ select undo.compare('{}') $$, '42501', null, 'or uses its functions');
set local role anon;
select throws_ok(
  $$ select public.undo_change('00000000-0000-4000-8000-000000000005') $$,
  '42501', null, 'and without a login there is nothing'
);

select * from finish();
rollback;
