-- A goal can count money, something else such as books or kilometres, or
-- nothing: then it is only done or not. All amounts of a goal, also its moves,
-- are in hundredths of what it counts, which are cents for money.
alter table public.goals
  add column kind text not null default 'money' check (kind in ('money', 'number', 'done')),
  -- What a number counts, such as "books".
  add column unit text not null default '' check (unit = btrim(unit) and char_length(unit) <= 20),
  add constraint goals_number_has_unit check ((kind = 'number') = (unit <> '')),
  add constraint goals_done_is_whole check (kind <> 'done' or target_cents = 100);

-- The kind never changes, because the moves were made for it.
grant insert (kind, unit), update (unit) on public.goals to authenticated;

create or replace function public.check_goal_move()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  goal_kind text;
  total bigint;
begin
  select kind into goal_kind from public.goals where id = new.goal_id for update;
  select coalesce(sum(cents), 0) + new.cents into total
    from public.goal_moves where goal_id = new.goal_id;
  if total < 0 then
    raise exception 'There is not that much set aside.' using errcode = '23514';
  end if;
  if goal_kind = 'done' and total not in (0, 100) then
    raise exception 'It is either done or not.' using errcode = '23514';
  end if;
  return new;
end;
$$;

-- Only money leaves what is free this month.
create or replace view public.monthly_set_aside with (security_invoker = true) as
select date_trunc('month', moved_on)::date as month, sum(cents)::bigint as cents
from public.goal_moves
join public.goals on goals.id = goal_moves.goal_id
where goals.kind = 'money'
group by 1;
