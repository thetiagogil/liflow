-- Finding entries again, and only the ones of the person who looks.
begin;

create extension if not exists pgtap with schema extensions;
select plan(12);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'first@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'second@example.com');
insert into public.accounts (id, owner_id, name, kind) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000000', 'Bank', 'bank'),
  ('aaaaaaaa-0000-0000-0000-000000000002', 'aaaaaaaa-0000-0000-0000-000000000000', 'Cash', 'cash');
insert into public.categories (id, owner_id, kind, name) values
  ('aaaaaaaa-0000-0000-0000-000000000003', 'aaaaaaaa-0000-0000-0000-000000000000', 'expense', 'Café');
insert into public.entries (owner_id, kind, cents, happened_on, account_id, to_account_id, category_id, note)
select 'aaaaaaaa-0000-0000-0000-000000000000', kind, cents, day::date,
  'aaaaaaaa-0000-0000-0000-000000000001', other::uuid, category::uuid, note
from (values
  ('expense', 100, '2026-11-30', null, 'aaaaaaaa-0000-0000-0000-000000000003', 'Almoço 100%'),
  ('expense', 200, '2026-12-01', null, null, 'Livro'),
  ('income', 5000, '2026-12-02', null, null, ''),
  ('transfer', 300, '2026-12-03', 'aaaaaaaa-0000-0000-0000-000000000002', null, '')
) as examples (kind, cents, day, other, category, note);

set local role authenticated;
set local request.jwt.claims = '{"sub": "aaaaaaaa-0000-0000-0000-000000000000"}';

select results_eq(
  $$ select * from public.total_entries() $$,
  $$ values (4::bigint, 300::bigint, 5000::bigint, 300::bigint, 0::bigint) $$,
  'without filters, everything counts, and transfers stay apart'
);
select results_eq(
  $$ select cents from public.find_entries(words => ' ALMOCO ') $$,
  $$ values (100::bigint) $$,
  'accents, capitals and spaces around do not matter'
);
select results_eq(
  $$ select cents from public.find_entries(words => 'cafe') $$,
  $$ values (100::bigint) $$,
  'the name of the category is searched too'
);
select results_eq(
  $$ select cents from public.find_entries(words => '%') $$,
  $$ values (100::bigint) $$,
  'a sign is only a sign'
);
select results_eq(
  $$ select cents from public.find_entries(in_account => 'aaaaaaaa-0000-0000-0000-000000000002') $$,
  $$ values (300::bigint) $$,
  'an account also finds the transfers that arrive in it'
);
select results_eq(
  $$ select cents from public.find_entries(in_category => 'aaaaaaaa-0000-0000-0000-000000000003') $$,
  $$ values (100::bigint) $$,
  'filters by category'
);
select results_eq(
  $$ select cents from public.find_entries(without_category => true) order by cents $$,
  $$ values (200::bigint), (5000) $$,
  'finds what still needs a category'
);
select results_eq(
  $$ select cents from public.find_entries(first_day => '2026-12-01', last_day => '2026-12-02') order by cents $$,
  $$ values (200::bigint), (5000) $$,
  'both days of the dates count'
);
select results_eq(
  $$ select * from public.total_entries(of_kind => 'expense', first_day => '2026-12-01') $$,
  $$ values (1::bigint, 200::bigint, 0::bigint, 0::bigint, 0::bigint) $$,
  'filters work together'
);

set local request.jwt.claims = '{"sub": "bbbbbbbb-0000-0000-0000-000000000000"}';
select is_empty(
  $$ select 1 from public.find_entries() $$,
  'nobody finds the entries of another person'
);
select results_eq(
  $$ select found from public.total_entries() $$,
  $$ values (0::bigint) $$,
  'nobody adds up the entries of another person'
);

set local role anon;
set local request.jwt.claims = '{}';
select throws_ok(
  $$ select 1 from public.find_entries() $$, '42501', null,
  'nobody searches without logging in'
);

select * from finish();
rollback;
