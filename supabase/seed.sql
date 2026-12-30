-- Made-up data for the local database. It never goes online.

-- Two people, both with the password "liflow-local". Ana is the example user.
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new
)
select
  '00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated',
  email, extensions.crypt('liflow-local', extensions.gen_salt('bf')), now(),
  '{"provider": "email", "providers": ["email"]}', '{}', now(), now(),
  '', '', '', ''
from (values
  ('00000000-0000-0000-0000-000000000001'::uuid, 'ana@example.com'),
  ('00000000-0000-0000-0000-000000000002'::uuid, 'rui@example.com')
) as people (id, email);

insert into auth.identities (
  id, user_id, provider, provider_id, identity_data, created_at, updated_at
)
select
  gen_random_uuid(), id, 'email', id::text,
  jsonb_build_object('sub', id, 'email', email, 'email_verified', true),
  now(), now()
from auth.users;

update public.profiles
set name = 'Ana'
where id = '00000000-0000-0000-0000-000000000001';

update public.profiles
set name = 'Rui'
where id = '00000000-0000-0000-0000-000000000002';

-- Ana has a bit of everything. Rui has nothing, to see the empty pages.
insert into public.accounts (owner_id, name, kind, starting_cents, is_archived, created_at)
select '00000000-0000-0000-0000-000000000001', name, kind, cents, is_archived, now() - interval '60 days' + n * interval '1 second'
from (values
  (1, 'Conta à ordem', 'bank', 67640, false),
  (2, 'Carteira', 'cash', 3500, false),
  (3, 'Cartão refeição', 'meal_card', 8640, false),
  (4, 'Poupança investida', 'investment', 50000, false),
  (5, 'Conta antiga', 'bank', 0, true)
) as accounts (n, name, kind, cents, is_archived);

-- The last weeks of Ana. Nothing today, so that Início has something to ask.
insert into public.entries (owner_id, kind, cents, happened_on, account_id, category_id, note, created_at)
select
  accounts.owner_id, movements.kind, cents, current_date - days_ago, accounts.id, categories.id, note,
  now() - days_ago * interval '1 day'
from (values
  (1, 'expense', 980, 'Cartão refeição', 'Restaurantes', 'Almoço'),
  (1, 'expense', 2315, 'Conta à ordem', 'Supermercado', ''),
  (2, 'expense', 1240, 'Conta à ordem', 'Transportes', 'Comboio'),
  (3, 'expense', 3490, 'Conta à ordem', 'Compras', 'Presente'),
  (3, 'expense', 150, 'Carteira', 'Restaurantes', 'Café'),
  (5, 'expense', 4175, 'Conta à ordem', 'Supermercado', 'Compras da semana'),
  (6, 'expense', 1200, 'Conta à ordem', 'Lazer', 'Cinema'),
  (8, 'income', 2500, 'Carteira', 'Outras receitas', 'Venda de um livro'),
  (9, 'expense', 1520, 'Conta à ordem', 'Saúde', 'Farmácia'),
  (12, 'expense', 3860, 'Conta à ordem', 'Supermercado', ''),
  (15, 'expense', 35000, 'Conta à ordem', 'Casa', 'Renda'),
  (16, 'income', 100000, 'Conta à ordem', 'Ordenado', ''),
  (21, 'expense', 2990, 'Conta à ordem', 'Lazer', 'Ginásio'),
  (33, 'expense', 5230, 'Conta à ordem', 'Supermercado', ''),
  (40, 'expense', 35000, 'Conta à ordem', 'Casa', 'Renda'),
  (47, 'income', 100000, 'Conta à ordem', 'Ordenado', ''),
  (64, 'expense', 6140, 'Conta à ordem', 'Supermercado', ''),
  (71, 'expense', 35000, 'Conta à ordem', 'Casa', 'Renda'),
  (74, 'expense', 2450, 'Conta à ordem', 'Restaurantes', 'Jantar')
) as movements (days_ago, kind, cents, account, category, note)
join public.accounts
  on accounts.name = movements.account
  and accounts.owner_id = '00000000-0000-0000-0000-000000000001'
join public.categories
  on categories.name = movements.category
  and categories.kind = movements.kind
  and categories.owner_id = accounts.owner_id;

insert into public.entries (owner_id, kind, cents, happened_on, account_id, to_account_id, note, created_at)
select
  origin.owner_id, 'transfer', cents, current_date - days_ago, origin.id, target.id, note,
  now() - days_ago * interval '1 day'
from (values
  (4, 4000, 'Conta à ordem', 'Carteira', 'Levantamento'),
  (15, 10000, 'Conta à ordem', 'Poupança investida', '')
) as transfers (days_ago, cents, from_name, to_name, note)
join public.accounts as origin
  on origin.name = from_name and origin.owner_id = '00000000-0000-0000-0000-000000000001'
join public.accounts as target
  on target.name = to_name and target.owner_id = origin.owner_id;

-- The bank was last compared more than a week ago, so Início asks for it.
insert into public.balance_checks (owner_id, account_id, checked_on, real_cents)
select owner_id, accounts.id, current_date - days_ago, real_cents
from (values
  ('Conta à ordem', 9, 101250),
  ('Carteira', 2, 9850),
  ('Cartão refeição', 1, 7660)
) as checks (name, days_ago, real_cents)
join public.accounts using (name)
where owner_id = '00000000-0000-0000-0000-000000000001';

-- The investment is worth 612,50 €: 500 at the start, 100 sent there, and a gain.
insert into public.entries (owner_id, kind, cents, happened_on, account_id, created_at)
select owner_id, 'gain', 1250, current_date - 3, id, now() - interval '3 days'
from public.accounts
where name = 'Poupança investida' and owner_id = '00000000-0000-0000-0000-000000000001';
insert into public.balance_checks (owner_id, account_id, checked_on, real_cents, untracked_cents)
select owner_id, id, current_date - 3, 61250, 1250
from public.accounts
where name = 'Poupança investida' and owner_id = '00000000-0000-0000-0000-000000000001';

-- What Ana shares with others, who only exist as names.
insert into public.people (id, owner_id, name) values
  ('00000000-0000-4000-8001-000000000001', '00000000-0000-0000-0000-000000000001', 'Rui'),
  ('00000000-0000-4000-8001-000000000002', '00000000-0000-0000-0000-000000000001', 'Vizinha');
insert into public.entries (id, owner_id, kind, cents, happened_on, account_id, category_id, person_id, note, created_at)
select examples.id::uuid, accounts.owner_id, examples.kind, cents, current_date - days_ago,
  case when paid_by is null or examples.kind <> 'expense' then accounts.id end,
  categories.id, paid_by::uuid, note, now() - days_ago * interval '1 day'
from (values
  ('00000000-0000-4000-8002-000000000001', 2, 'expense', 3600, 'Restaurantes', null, 'Jantar'),
  ('00000000-0000-4000-8002-000000000002', 6, 'expense', 1400, 'Lazer', '00000000-0000-4000-8001-000000000001', 'Bilhetes'),
  ('00000000-0000-4000-8002-000000000003', 11, 'expense', 1000, 'Casa', null, 'Lâmpadas da escada'),
  ('00000000-0000-4000-8002-000000000004', 7, 'payback_in', 200, null, '00000000-0000-4000-8001-000000000002', '')
) as examples (id, days_ago, kind, cents, category, paid_by, note)
join public.accounts
  on accounts.name = 'Conta à ordem' and accounts.owner_id = '00000000-0000-0000-0000-000000000001'
left join public.categories
  on categories.name = category and categories.owner_id = accounts.owner_id and categories.kind = 'expense';
insert into public.splits (owner_id, entry_id, person_id, cents)
select '00000000-0000-0000-0000-000000000001', entry_id::uuid, person_id::uuid, cents
from (values
  ('00000000-0000-4000-8002-000000000001', '00000000-0000-4000-8001-000000000001', 1800),
  ('00000000-0000-4000-8002-000000000002', '00000000-0000-4000-8001-000000000001', 700),
  ('00000000-0000-4000-8002-000000000003', '00000000-0000-4000-8001-000000000002', 500)
) as parts (entry_id, person_id, cents);

-- A gift list and a list for the house. One gift was bought with an expense.
insert into public.lists (id, owner_id, kind, name, year, happens_on) values
  ('00000000-0000-4000-8003-000000000001', '00000000-0000-0000-0000-000000000001', 'gifts', '',
   extract(year from current_date), null),
  ('00000000-0000-4000-8003-000000000002', '00000000-0000-0000-0000-000000000001', 'general', 'Casa nova',
   null, current_date + 20);
insert into public.list_items (owner_id, list_id, name, person_id, planned_cents, is_done, real_cents, entry_id)
select '00000000-0000-0000-0000-000000000001', ('00000000-0000-4000-8003-00000000000' || list)::uuid,
  items.name, people.id, planned, is_done, real,
  case when items.name = 'Cachecol' then (
    select id from public.entries where note = 'Presente' and owner_id = '00000000-0000-0000-0000-000000000001'
  ) end
from (values
  (1, 'Cachecol', 'Vizinha', 3000, true, null),
  (1, 'Livro de receitas', 'Rui', 2000, false, null),
  (2, 'Candeeiro', null, 4500, true, 3990),
  (2, 'Tapete', null, 6000, false, null),
  (2, 'Medir a sala', null, null, false, null)
) as items (list, name, person, planned, is_done, real)
left join public.people
  on people.name = person and people.owner_id = '00000000-0000-0000-0000-000000000001';

-- A trip that is already over, with one expense paid by each of the two.
insert into public.lists (id, owner_id, kind, name, happens_on, ends_on, budget_cents) values
  ('00000000-0000-4000-8003-000000000003', '00000000-0000-0000-0000-000000000001', 'trip',
   'Fim de semana na praia', current_date - 6, current_date - 4, 15000);
update public.entries set trip_id = '00000000-0000-4000-8003-000000000003'
where id = '00000000-0000-4000-8002-000000000002';
insert into public.entries (id, owner_id, kind, cents, happened_on, account_id, category_id, trip_id, note, created_at)
select '00000000-0000-4000-8002-000000000005', accounts.owner_id, 'expense', 9000, current_date - 6,
  accounts.id, categories.id, '00000000-0000-4000-8003-000000000003', 'Alojamento', now() - interval '6 days'
from public.accounts
join public.categories on categories.owner_id = accounts.owner_id and categories.name = 'Lazer'
where accounts.name = 'Conta à ordem' and accounts.owner_id = '00000000-0000-0000-0000-000000000001';
insert into public.splits (owner_id, entry_id, person_id, cents) values
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-4000-8002-000000000005',
   '00000000-0000-4000-8001-000000000001', 4500);

-- What repeats: one is due today, one in the next days, and one renews soon.
insert into public.repeats (owner_id, kind, is_subscription, name, cents, account_id, category_id, every, starts_on, next_on)
select accounts.owner_id, plan.kind, is_subscription, plan.name, cents, accounts.id, categories.id,
  every, current_date + days, current_date + days
from (values
  ('expense', true, 'Ginásio', 2990, 'Saúde', 'month', 0),
  ('expense', false, 'Internet', 3500, 'Casa', 'month', 3),
  ('expense', true, 'Música', 799, 'Lazer', 'month', 11),
  ('expense', false, 'Seguro da casa', 12000, 'Casa', 'year', 45),
  ('income', false, 'Ordenado', 100000, 'Ordenado', 'month', 20)
) as plan (kind, is_subscription, name, cents, category, every, days)
join public.accounts
  on accounts.name = 'Conta à ordem' and accounts.owner_id = '00000000-0000-0000-0000-000000000001'
left join public.categories
  on categories.name = category and categories.kind = plan.kind and categories.owner_id = accounts.owner_id;

-- Monthly limits: one with room, one almost used, and one that was passed.
insert into public.budgets (owner_id, category_id, cents)
select owner_id, id, cents
from (values ('Supermercado', 20000), ('Restaurantes', 3500), ('Compras', 3000)) as limits (name, cents)
join public.categories using (name)
where owner_id = '00000000-0000-0000-0000-000000000001' and kind = 'expense';

-- A goal, with money set aside last month and this month.
insert into public.goals (id, owner_id, name, module, target_cents, target_on) values
  ('00000000-0000-4000-8004-000000000001', '00000000-0000-0000-0000-000000000001', 'Entrada para a casa',
   'finance', 1000000, (date_trunc('month', current_date) + interval '3 years')::date);
insert into public.goal_moves (owner_id, goal_id, cents, moved_on)
select '00000000-0000-0000-0000-000000000001', '00000000-0000-4000-8004-000000000001', cents, day
from (values
  (150000, (date_trunc('month', current_date) - interval '10 days')::date),
  (10000, date_trunc('month', current_date)::date)
) as moves (cents, day);
