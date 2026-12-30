-- What a person saves money for. Goals belong to the whole app, and each can
-- point to one module.
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 60),
  module text check (module in ('finance', 'body')),
  target_cents bigint not null check (target_cents between 1 and 100000000000),
  target_on date not null,
  created_at timestamptz not null default now(),
  unique (owner_id, id)
);

-- Money set aside for a goal, or taken back when it is below zero. It only
-- marks the money: no account changes.
create table public.goal_moves (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  goal_id uuid not null,
  cents bigint not null check (cents <> 0 and cents between -100000000000 and 100000000000),
  moved_on date not null,
  created_at timestamptz not null default now(),
  foreign key (owner_id, goal_id) references public.goals (owner_id, id) on delete cascade
);

create index goal_moves_by_goal on public.goal_moves (owner_id, goal_id, moved_on desc);

alter table public.goals enable row level security;
alter table public.goal_moves enable row level security;

revoke all on public.goals, public.goal_moves from public, anon, authenticated, service_role;
grant select, delete, insert (name, module, target_cents, target_on),
  update (name, module, target_cents, target_on)
  on public.goals to authenticated;
-- A mistake is put right with another move, so the history stays true.
grant select, insert (goal_id, cents, moved_on) on public.goal_moves to authenticated;

create policy "People read their own goals"
  on public.goals for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "People add their own goals"
  on public.goals for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "People change their own goals"
  on public.goals for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "People delete their own goals"
  on public.goals for delete to authenticated
  using ((select auth.uid()) = owner_id);

create policy "People read what they set aside"
  on public.goal_moves for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "People set money aside for themselves"
  on public.goal_moves for insert to authenticated
  with check ((select auth.uid()) = owner_id);

-- Nobody takes back more than there is, also from two devices at once.
create function public.check_goal_move()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  perform 1 from public.goals where id = new.goal_id for update;
  if new.cents + (
    select coalesce(sum(cents), 0) from public.goal_moves where goal_id = new.goal_id
  ) < 0 then
    raise exception 'There is not that much set aside.' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function public.check_goal_move from public, anon, authenticated, service_role;

create trigger check_goal_move
  before insert on public.goal_moves
  for each row execute function public.check_goal_move();

create view public.goal_totals with (security_invoker = true) as
select goals.id as goal_id, coalesce(sum(goal_moves.cents), 0)::bigint as cents
from public.goals
left join public.goal_moves on goal_moves.goal_id = goals.id
group by goals.id;

-- What was set aside in each month, less what was taken back, for all goals.
create view public.monthly_set_aside with (security_invoker = true) as
select date_trunc('month', moved_on)::date as month, sum(cents)::bigint as cents
from public.goal_moves
group by 1;

revoke all on public.goal_totals, public.monthly_set_aside
  from public, anon, authenticated, service_role;
grant select on public.goal_totals, public.monthly_set_aside to authenticated;
