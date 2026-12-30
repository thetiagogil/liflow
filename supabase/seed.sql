-- Made-up data for the local database. It never goes online.

-- Two people, both with the password "liflow-local". Ana is the example user.
-- The browser tests change the password of Rui.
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
