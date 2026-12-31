-- A key opens the body logs of its owner, and only for what they allowed.
begin;

create extension if not exists pgtap with schema extensions;
select plan(37);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');

create function pg_temp.hash(key text) returns text language sql as $$
  select encode(sha256(convert_to(key, 'UTF8')), 'hex');
$$;
grant execute on function pg_temp.hash to authenticated;

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';
select throws_ok(
  $$ insert into public.assistant_keys (key_hash, text_version) values (pg_temp.hash('first'), 1) $$,
  '23503', null, 'without a yes to health data there is no key'
);
insert into public.health_agreements (text_version, tracks)
  values (1, '{weight,sleep,food,workouts,pains,medicines}');
select throws_ok(
  $$ insert into public.assistant_keys (key_hash, text_version) values ('first', 1) $$,
  '23514', null, 'the key itself is never kept'
);
select throws_ok(
  $$ insert into public.assistant_keys (key_hash, text_version, may) values (pg_temp.hash('first'), 1, '{export}') $$,
  '23514', null, 'only what a key can do is allowed'
);
insert into public.assistant_keys (key_hash, text_version) values (pg_temp.hash('first'), 1);
insert into public.weights (day, grams) values ('2027-01-01', 78000);
reset role;
insert into public.pains (id, owner_id, day, name, score) values
  ('aaaaaaaa-1111-0000-0000-000000000000', 'aaaaaaaa-0000-0000-0000-000000000000', '2027-01-01', 'Back', 3);

set local role authenticated;
set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
select is_empty($$ select 1 from public.assistant_keys $$, 'a second user sees no key');
select is_empty($$ update public.assistant_keys set may = '{add}' returning 1 $$, 'or changes one');
select is_empty($$ delete from public.assistant_keys returning 1 $$, 'or deletes one');
insert into public.health_agreements (text_version, tracks) values (1, '{weight,pains}');
insert into public.assistant_keys (key_hash, text_version, may)
  values (pg_temp.hash('second'), 1, '{add,change,delete}');
insert into public.weights (day, grams) values ('2027-01-01', 60000);
select throws_ok(
  $$ select public.read_body_logs('second', '2027-01-01', '2027-01-31') $$,
  '42501', null, 'the functions are not for someone with a login'
);

set local role anon;
set local request.jwt.claims = '{}';
select throws_ok($$ select 1 from public.assistant_keys $$, '42501', null, 'a key gives no way into the tables');
select throws_ok(
  $$ select public.open_assistant_key('first') $$, '42501', null, 'or to whose key it is'
);
select throws_ok(
  $$ select public.export_account() $$, '42501', null, 'or to the rest of the account'
);
select throws_ok(
  $$ select public.read_body_logs('wrong', '2027-01-01', '2027-01-31') $$, '28000', null, 'a wrong key reads nothing'
);
select throws_ok(
  $$ select public.read_body_logs(null, '2027-01-01', '2027-01-31') $$, '28000', null, 'and neither does no key'
);
select throws_ok(
  $$ select public.write_body_logs('wrong', 'add', '[]') $$, '28000', null, 'a wrong key writes nothing'
);
select is_empty($$ select 1 from public.describe_assistant_key('wrong') $$, 'and opens nothing');
select results_eq(
  $$ select may, tracks from public.describe_assistant_key('second') $$,
  $$ values ('{add,change,delete}'::text[], '{weight,pains}'::text[]) $$, 'a key says what it opens'
);
select is(
  public.read_body_logs('first', '2027-01-01', '2027-01-31'),
  '{"weight": [{"day": "2027-01-01", "grams": 78000}], "sleep": [], "food": [], "workouts": [],
    "pains": [{"id": "aaaaaaaa-1111-0000-0000-000000000000", "day": "2027-01-01", "name": "Back", "score": 3, "note": ""}],
    "medicines": []}'::jsonb,
  'a key reads everything its owner logs, and nothing of another'
);
select is(
  public.read_body_logs('first', '2027-01-02', '2027-01-31') -> 'weight', '[]'::jsonb, 'only between the two days'
);

-- What was not allowed.
select throws_ok(
  $$ select public.write_body_logs('first', 'add', '[{"track": "weight", "day": "2027-01-02", "grams": 78000}]') $$,
  '42501', null, 'a key that only reads adds nothing'
);
select throws_ok(
  $$ select public.write_body_logs('first', 'change', '[{"track": "weight", "day": "2027-01-01", "grams": 1}]') $$,
  '42501', null, 'or changes'
);
select throws_ok(
  $$ select public.write_body_logs('first', 'delete', '[{"track": "weight", "day": "2027-01-01"}]') $$,
  '42501', null, 'or deletes'
);
select throws_ok(
  $$ select public.write_body_logs('second', null, '[]') $$, '42501', null, 'doing nothing in particular is refused'
);
select throws_ok(
  $$ select public.write_body_logs('second', 'add', '[{"track": "food", "day": "2027-01-02", "meal": "lunch", "eaten": "Soup"}]') $$,
  '42501', null, 'and so is what the person does not log'
);

-- Another person's logs.
select throws_ok(
  $$ select public.write_body_logs('second', 'change',
     '[{"track": "pains", "id": "aaaaaaaa-1111-0000-0000-000000000000", "day": "2027-01-01", "name": "Mine", "score": 1, "note": ""}]') $$,
  'P0002', null, 'a key never changes the log of another person'
);
select throws_ok(
  $$ select public.write_body_logs('second', 'delete', '[{"track": "pains", "id": "aaaaaaaa-1111-0000-0000-000000000000"}]') $$,
  'P0002', null, 'or deletes it'
);
select lives_ok(
  $$ select public.write_body_logs('second', 'add',
     '[{"track": "weight", "day": "2027-01-05", "grams": 61000, "owner_id": "aaaaaaaa-0000-0000-0000-000000000000"}]') $$,
  'an owner in what is sent'
);
reset role;
select results_eq(
  $$ select owner_id::text from public.weights where day = '2027-01-05' $$,
  $$ values ('bbbbbbbb-0000-0000-0000-000000000000') $$, 'is ignored'
);

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';
update public.assistant_keys set may = '{add,change,delete}';
set local role anon;

-- What was allowed.
select is(
  public.write_body_logs('first', 'add', '[
    {"track": "sleep", "day": "2027-01-02", "bed_at": "23:30", "woke_at": "07:00"},
    {"track": "food", "day": "2027-01-02", "meal": "lunch", "eaten": "Soup"},
    {"track": "workouts", "day": "2027-01-02", "name": "Run", "minutes": 30, "note": ""},
    {"track": "pains", "day": "2027-01-02", "name": "Knee", "score": 2, "note": ""},
    {"track": "medicines", "day": "2027-01-02", "name": "Vitamin", "taken_at": "09:00", "note": ""}
  ]') #- '{2,id}' #- '{3,id}' #- '{4,id}',
  '[{"track": "sleep", "day": "2027-01-02", "bed_at": "23:30:00", "woke_at": "07:00:00", "rested": null},
    {"track": "food", "day": "2027-01-02", "meal": "lunch", "eaten": "Soup"},
    {"track": "workouts", "day": "2027-01-02", "name": "Run", "minutes": 30, "note": ""},
    {"track": "pains", "day": "2027-01-02", "name": "Knee", "score": 2, "note": ""},
    {"track": "medicines", "day": "2027-01-02", "name": "Vitamin", "taken_at": "09:00:00", "note": ""}]'::jsonb,
  'several things are added at once'
);
select throws_ok(
  $$ select public.write_body_logs('first', 'add', '[
    {"track": "food", "day": "2027-01-03", "meal": "lunch", "eaten": "Rice"},
    {"track": "weight", "day": "2027-01-01", "grams": 90000}]') $$,
  '23505', null, 'adding never writes over a log'
);
select is(
  public.read_body_logs('first', '2027-01-03', '2027-01-03') -> 'food', '[]'::jsonb, 'and then nothing is kept'
);
select throws_ok(
  $$ select public.write_body_logs('first', 'add', '[{"track": "weight", "day": "2027-01-04", "grams": 780}]') $$,
  '23514', null, 'a weight that makes no sense is refused'
);
select is(
  public.write_body_logs('first', 'change', '[{"track": "weight", "day": "2027-01-01", "grams": 77500}]'),
  '[{"track": "weight", "day": "2027-01-01", "grams": 77500}]'::jsonb, 'a log is changed'
);
select is(
  public.write_body_logs('first', 'delete', '[{"track": "pains", "id": "aaaaaaaa-1111-0000-0000-000000000000"}]')
    -> 0 ->> 'name',
  'Back', 'and deleted, giving what it was'
);
reset role;
select results_eq(
  $$ select grams from public.weights where owner_id = 'bbbbbbbb-0000-0000-0000-000000000000' order by day $$,
  $$ values (60000), (61000) $$, 'the second user still has the same'
);

-- The end of a key.
set local role authenticated;
delete from public.assistant_keys;
set local role anon;
select throws_ok(
  $$ select public.read_body_logs('first', '2027-01-01', '2027-01-31') $$, '28000', null, 'a deleted key opens nothing'
);
select lives_ok(
  $$ select public.read_body_logs('second', '2027-01-01', '2027-01-31') $$, 'and the key of another still does'
);
set local role authenticated;
set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
delete from public.health_agreements;
reset role;
select is_empty($$ select 1 from public.assistant_keys $$, 'taking back the yes to health data deletes the key');
set local role anon;
select throws_ok(
  $$ select public.read_body_logs('second', '2027-01-01', '2027-01-31') $$, '28000', null, 'and it opens nothing'
);

select * from finish();
rollback;
