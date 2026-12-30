-- Lists, and a gift that is bought only once.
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
insert into public.lists (id, owner_id, kind, year) values
  ('aaaaaaaa-0000-0000-0000-0000000000f1', 'aaaaaaaa-0000-0000-0000-000000000000', 'gifts', 2026);
insert into public.list_items (id, owner_id, list_id, name, person_id, planned_cents) values
  ('aaaaaaaa-0000-0000-0000-0000000000e1', 'aaaaaaaa-0000-0000-0000-000000000000',
   'aaaaaaaa-0000-0000-0000-0000000000f1', 'Book', 'aaaaaaaa-0000-0000-0000-00000000000a', 2000),
  ('aaaaaaaa-0000-0000-0000-0000000000e2', 'aaaaaaaa-0000-0000-0000-000000000000',
   'aaaaaaaa-0000-0000-0000-0000000000f1', 'Scarf', 'aaaaaaaa-0000-0000-0000-00000000000a', 1500);

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';

select lives_ok(
  $$ insert into public.lists (kind, name, happens_on) values ('general', 'House', '2027-01-10') $$,
  'a list can have a date'
);
select throws_ok(
  $$ insert into public.lists (kind, year) values ('gifts', 2026) $$, '23505', null,
  'there is one gift list for each year'
);
select throws_ok(
  $$ insert into public.lists (kind) values ('gifts') $$, '23514', null,
  'a gift list needs its year'
);
select throws_ok(
  $$ insert into public.lists (kind) values ('general') $$, '23514', null,
  'another list needs a name'
);

-- A gift is bought once.
select throws_ok(
  $$ select public.buy_list_item('aaaaaaaa-0000-0000-0000-0000000000e1',
    '{"in_cents": 0, "in_day": "2026-12-05", "in_account": "aaaaaaaa-0000-0000-0000-000000000001"}') $$,
  '23514', null, 'an expense that is not right is refused'
);
select results_eq(
  $$ select count(*) filter (where is_done), (select count(*) from public.entries) from public.list_items $$,
  $$ values (0::bigint, 0::bigint) $$, 'and then nothing is saved'
);
select lives_ok(
  $$ select public.buy_list_item('aaaaaaaa-0000-0000-0000-0000000000e1',
    '{"in_cents": 1801, "in_day": "2026-12-05", "in_note": "Book", "in_account": "aaaaaaaa-0000-0000-0000-000000000001",
      "split_by": "parts", "own_parts": 1, "shares": [{"person": "aaaaaaaa-0000-0000-0000-00000000000a", "value": 1}]}') $$,
  'a gift is bought with its expense, which can be split'
);
select throws_ok(
  $$ select public.buy_list_item('aaaaaaaa-0000-0000-0000-0000000000e1',
    '{"in_cents": 1801, "in_day": "2026-12-05", "in_account": "aaaaaaaa-0000-0000-0000-000000000001"}') $$,
  'PT409', null, 'buying it again is refused'
);
select results_eq(
  $$ select kind, cents, others_cents, note from public.entries $$,
  $$ values ('expense', 1801::bigint, 900::bigint, 'Book') $$,
  'so the gift is in the entries only once'
);
select results_eq(
  $$ select cents from public.account_balances $$, $$ values (8199::bigint) $$,
  'and left the account only once'
);
select throws_ok(
  $$ update public.list_items set is_done = true, entry_id = (select id from public.entries)
     where name = 'Scarf' $$, '23505', null,
  'one expense is never two gifts'
);
select throws_ok(
  $$ update public.list_items set real_cents = 1801 where name = 'Book' $$, '23514', null,
  'a gift with an expense has no other cost'
);
select throws_ok(
  $$ update public.list_items set is_done = false where name = 'Book' $$, '23514', null,
  'what has a cost is done'
);
delete from public.splits;
select throws_ok(
  $$ update public.entries set kind = 'income' $$, '23503', null,
  'its expense stays an expense'
);

-- An income can't be what a gift cost.
insert into public.entries (kind, cents, happened_on, account_id)
values ('income', 500, '2026-12-06', 'aaaaaaaa-0000-0000-0000-000000000001');
select throws_ok(
  $$ update public.list_items set is_done = true,
       entry_id = (select id from public.entries where kind = 'income')
     where name = 'Scarf' $$, '23503', null,
  'only an expense can be picked'
);

delete from public.entries where kind = 'expense';
select results_eq(
  $$ select is_done, entry_id from public.list_items where name = 'Book' $$,
  $$ values (true, null::uuid) $$,
  'without its expense, the gift stays bought'
);

-- Someone else.
set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
select is_empty($$ select * from public.lists $$, 'a second user sees no lists');
select is_empty($$ select * from public.list_items $$, 'or what is in them');
select is_empty(
  $$ update public.list_items set name = 'Mine' returning 1 $$, 'or changes it'
);
select is_empty($$ delete from public.lists returning 1 $$, 'or deletes a list');
select throws_ok(
  $$ insert into public.list_items (list_id, name)
     values ('aaaaaaaa-0000-0000-0000-0000000000f1', 'Mine') $$, '23503', null,
  'or adds to one'
);
select throws_ok(
  $$ select public.buy_list_item('aaaaaaaa-0000-0000-0000-0000000000e2', '{}') $$,
  'PT404', null, 'or buys from one'
);

select * from finish();
rollback;
