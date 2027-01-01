-- Taking everything out, and deleting the account.
begin;

create extension if not exists pgtap with schema extensions;
select plan(12);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');

-- The same examples for both, with something in every table.
create function pg_temp.fill(who uuid) returns void language plpgsql as $$
declare
  account uuid;
  other uuid;
  person uuid;
  category uuid;
  list uuid;
  goal uuid;
  habit uuid;
  item uuid;
  entry uuid := gen_random_uuid();
begin
  insert into public.accounts (owner_id, name, kind) values (who, 'Bank', 'bank') returning id into account;
  insert into public.accounts (owner_id, name, kind) values (who, 'Fund', 'investment') returning id into other;
  insert into public.people (owner_id, name) values (who, 'One') returning id into person;
  select id into category from public.categories where owner_id = who and kind = 'expense' limit 1;
  insert into public.lists (owner_id, kind, name) values (who, 'general', 'House') returning id into list;
  insert into public.list_items (owner_id, list_id, name) values (who, list, 'Lamp');
  insert into public.entries (id, owner_id, kind, cents, happened_on, account_id, category_id)
    values (entry, who, 'expense', 1000, '2026-12-01', account, category);
  insert into public.splits (owner_id, entry_id, person_id, cents) values (who, entry, person, 500);
  insert into public.entries (owner_id, kind, cents, happened_on, account_id, to_account_id)
    values (who, 'transfer', 100, '2026-12-01', account, other);
  insert into public.balance_checks (owner_id, account_id, checked_on, real_cents) values (who, account, '2026-12-02', 1);
  insert into public.quiet_days (owner_id, day) values (who, '2026-12-03');
  insert into public.repeats (owner_id, kind, name, cents, account_id, every, starts_on, next_on)
    values (who, 'expense', 'Rent', 100, account, 'month', '2026-12-01', '2027-01-01');
  insert into public.budgets (owner_id, category_id, cents) values (who, category, 100);
  insert into public.goals (owner_id, name, target_cents, target_on) values (who, 'House', 100, '2030-01-01') returning id into goal;
  insert into public.goal_moves (owner_id, goal_id, cents, moved_on) values (who, goal, 10, '2026-12-01');
  insert into public.habits (owner_id, name, times) values (who, 'Read', 3) returning id into habit;
  insert into public.habit_ticks (owner_id, habit_id, day) values (who, habit, '2026-12-01');
  insert into public.health_agreements (owner_id, text_version, tracks) values (who, 1, '{weight}');
  insert into public.assistant_keys (owner_id, key_hash, text_version)
    values (who, encode(sha256(who::text::bytea), 'hex'), 1);
  insert into public.weights (owner_id, day, grams) values (who, '2026-12-01', 70000);
  insert into public.nights (owner_id, day, rested) values (who, '2026-12-01', 3);
  insert into public.meals (owner_id, day, meal, eaten) values (who, '2026-12-01', 'lunch', 'Soup');
  insert into public.workouts (owner_id, day, name, minutes) values (who, '2026-12-01', 'Run', 30);
  insert into public.pains (owner_id, day, name, score) values (who, '2026-12-01', 'Back', 2);
  insert into public.medicines (owner_id, day, name, taken_at) values (who, '2026-12-01', 'Vitamin', '09:00');
  insert into public.plan_items (owner_id, title, days, starts_on) values (who, 'Walk', '{tue}', '2026-12-01') returning id into item;
  insert into public.plan_ticks (owner_id, item_id, day) values (who, item, '2026-12-01');
  insert into public.appointments (owner_id, day, name) values (who, '2026-12-01', 'Dentist');
  insert into public.vaccines (owner_id, day, name) values (who, '2026-12-01', 'Flu');
end;
$$;
select pg_temp.fill('aaaaaaaa-0000-0000-0000-000000000000');
select pg_temp.fill('bbbbbbbb-0000-0000-0000-000000000000');

-- How many rows each table has of a person. It finds the tables by itself.
create function pg_temp.count_rows(who uuid) returns table (name text, amount bigint)
language plpgsql as $$
begin
  for name in
    select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' order by 1
  loop
    execute format('select count(*) from public.%I where %I = $1', name,
      case name when 'profiles' then 'id' else 'owner_id' end) into amount using who;
    return next;
  end loop;
end;
$$;

create temp table untouched as
  select * from pg_temp.count_rows('bbbbbbbb-0000-0000-0000-000000000000');

select is_empty(
  $$ select name from pg_temp.count_rows('aaaaaaaa-0000-0000-0000-000000000000') where amount = 0 $$,
  'the examples fill every table, so a new table has to be added here'
);

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';
create temp table taken as select public.export_account() as everything;
reset role;

select results_eq(
  $$ select key, jsonb_array_length(value)::bigint from taken, jsonb_each(everything) order by key $$,
  $$ select name, amount from pg_temp.count_rows('aaaaaaaa-0000-0000-0000-000000000000') order by name $$,
  'the export has every row of every table, and nothing of the second user'
);
select ok(
  (select everything::text not like '%bbbbbbbb-0000%' from taken), 'not even their id'
);
select is(
  (select everything -> 'goals' -> 0 ->> 'name' from taken), 'House', 'and the rows are complete'
);

set local role anon;
select throws_ok($$ select public.export_account() $$, '42501', null, 'without a login there is no export');
select throws_ok($$ select public.delete_account() $$, '42501', null, 'and nothing to delete');
set local role authenticated;
set local request.jwt.claims = '{"sub": "cccccccc-0000-0000-0000-000000000000"}';
select throws_ok($$ select public.delete_account() $$, 'P0002', null, 'an account that is gone cannot go again');

set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';
select lives_ok($$ select public.delete_account() $$, 'a person deletes their account');
reset role;

select is_empty(
  $$ select name from pg_temp.count_rows('aaaaaaaa-0000-0000-0000-000000000000') where amount > 0 $$,
  'nothing of them is left in any table'
);
select is_empty(
  $$ select 1 from auth.users where id = 'aaaaaaaa-0000-0000-0000-000000000000' $$, 'the login is gone'
);
select results_eq(
  $$ select name, amount from pg_temp.count_rows('bbbbbbbb-0000-0000-0000-000000000000') $$,
  $$ select name, amount from untouched $$,
  'the second user still has everything'
);
select isnt_empty(
  $$ select 1 from auth.users where id = 'bbbbbbbb-0000-0000-0000-000000000000' $$, 'and their login'
);

select * from finish();
rollback;
