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

-- The last days of Ana's body, up to yesterday. Rui has not agreed yet.
insert into public.health_agreements (owner_id, text_version, tracks) values
  ('00000000-0000-0000-0000-000000000001', 3, '{weight,sleep,food,workouts,pains,medicines}');
insert into public.weights (owner_id, day, grams)
select '00000000-0000-0000-0000-000000000001', current_date - days_ago, grams
from (values
  (14, 79400), (13, 79100), (12, 79300), (11, 78900), (10, 78800), (9, 79000), (8, 78600),
  (7, 78700), (6, 78400), (5, 78500), (4, 78200), (3, 78300), (2, 78100), (1, 78000)
) as weights (days_ago, grams);
insert into public.nights (owner_id, day, bed_at, woke_at, rested)
select '00000000-0000-0000-0000-000000000001', current_date - days_ago, bed_at::time, woke_at::time, rested
from (values
  (9, '23:50', '06:40', 3), (8, '23:10', '06:30', 3), (7, '00:15', '07:00', 2), (6, '23:20', '07:10', 4),
  (4, '23:45', '06:30', 3), (3, '23:15', '06:30', 4), (2, '23:40', '06:40', 4), (1, '23:30', '07:00', 4)
) as nights (days_ago, bed_at, woke_at, rested);
insert into public.meals (owner_id, day, meal, eaten)
select '00000000-0000-0000-0000-000000000001', current_date - days_ago, meal, eaten
from (values
  (1, 'breakfast', 'Papas de aveia com banana'), (1, 'lunch', 'Frango grelhado, arroz e salada'),
  (1, 'snack', 'Iogurte e uma maçã'),
  (2, 'breakfast', 'Torradas com queijo'), (2, 'lunch', 'Massa com atum'), (2, 'dinner', 'Sopa de legumes e ovo'),
  (3, 'breakfast', 'Iogurte com granola'), (3, 'lunch', 'Bacalhau com batatas'), (3, 'dinner', 'Omelete de cogumelos')
) as meals (days_ago, meal, eaten);
insert into public.workouts (owner_id, day, name, minutes, note)
select '00000000-0000-0000-0000-000000000001', current_date - days_ago, name, minutes, note
from (values
  (1, 'Caminhada', 30, 'À hora de almoço'), (2, 'Ginásio', 60, 'Pernas'), (3, 'Corrida', 35, ''),
  (4, 'Natação', 50, ''), (8, 'Ginásio', 60, 'Costas'), (11, 'Corrida', 35, '')
) as workouts (days_ago, name, minutes, note);
insert into public.pains (owner_id, day, name, score, note) values
  ('00000000-0000-0000-0000-000000000001', current_date - 1, 'Costas', 3, 'Depois de estar sentado'),
  ('00000000-0000-0000-0000-000000000001', current_date - 3, 'Joelho direito', 4, 'Depois da corrida');
insert into public.medicines (owner_id, day, name, taken_at) values
  ('00000000-0000-0000-0000-000000000001', current_date - 1, 'Vitamina D', '09:00'),
  ('00000000-0000-0000-0000-000000000001', current_date - 3, 'Vitamina D', '09:10');
insert into public.plan_items (id, owner_id, title, days, minutes, starts_on)
select ('00000000-0000-0000-0000-00000000050' || place)::uuid, '00000000-0000-0000-0000-000000000001',
  title, days::text[], minutes, current_date - 14
from (values
  (1, 'Caminhada', '{mon,tue,wed,thu,fri,sat,sun}', 20),
  (2, 'Ginásio', '{mon,thu}', 45),
  (3, 'Beber 2 litros de água', '{mon,tue,wed,thu,fri,sat,sun}', null),
  (4, 'Preparar o almoço de amanhã', '{mon,tue,wed,thu,sun}', null)
) as items (place, title, days, minutes);
insert into public.plan_ticks (owner_id, item_id, day)
select '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000503', current_date - days_ago
from generate_series(0, 4) as days_ago;
insert into public.appointments (owner_id, day, starts_at, name, place, note)
select '00000000-0000-0000-0000-000000000001', current_date + days, starts_at::time, name, place, note
from (values
  (6, '10:30', 'Dentista', 'Clínica do bairro', ''), (33, null, 'Análises', '', 'Em jejum'),
  (-172, '10:00', 'Dentista', 'Clínica do bairro', 'Limpeza'), (-95, '16:15', 'Médico de família', 'Centro de saúde', ''),
  (-355, '09:30', 'Dentista', 'Clínica do bairro', '')
) as appointments (days, starts_at, name, place, note);
insert into public.vaccines (owner_id, day, name, next_on, note)
select '00000000-0000-0000-0000-000000000001', current_date - days_ago, name, current_date + next_in, note
from (values (75, 'Gripe', 290, ''), (1200, 'Tétano', 2450, 'Reforço'), (440, 'Gripe', -75, ''))
  as vaccines (days_ago, name, next_in, note);
insert into public.habits (id, owner_id, name, module, times) values
  ('00000000-0000-4000-8005-000000000001', '00000000-0000-0000-0000-000000000001', 'Ler antes de dormir', null, 3),
  ('00000000-0000-4000-8005-000000000002', '00000000-0000-0000-0000-000000000001', 'Alongamentos', 'fitness', 7);
insert into public.habit_ticks (owner_id, habit_id, day)
select '00000000-0000-0000-0000-000000000001', id::uuid, current_date - days_ago
from (values
  ('00000000-0000-4000-8005-000000000001', 2), ('00000000-0000-4000-8005-000000000002', 1)
) as habits (id, first_day), generate_series(first_day, 27, first_day) as days_ago;
insert into public.goals (id, owner_id, name, kind, unit, target_cents, target_on) values
  ('00000000-0000-4000-8004-000000000002', '00000000-0000-0000-0000-000000000001', 'Ler mais', 'number', 'livros', 1200,
   current_date + 330),
  ('00000000-0000-4000-8004-000000000003', '00000000-0000-0000-0000-000000000001', 'Correr 10 km sem parar', 'done', '', 100,
   current_date + 120);
insert into public.goal_moves (owner_id, goal_id, cents, moved_on) values
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-4000-8004-000000000002', 200, current_date - 9),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-4000-8004-000000000002', 100, current_date - 2);
