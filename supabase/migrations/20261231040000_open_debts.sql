-- A payback settles the oldest debts of a person first, wherever it is
-- recorded. So the debts of a trip can be settled from outside of it.

-- The same rows as before, now with their order and whether it is a payback.
create or replace view public.debt_moves with (security_invoker = true) as
-- Their part of what the owner paid.
select
  splits.person_id, entries.trip_id, splits.cents,
  false as is_payback, entries.happened_on, entries.created_at, entries.id as entry_id
from public.splits
join public.entries on entries.id = splits.entry_id
where entries.person_id is null
union all
-- The owner's part of what they paid.
select person_id, trip_id, others_cents - cents, false, happened_on, created_at, id
from public.entries
where kind = 'expense' and person_id is not null
union all
select
  person_id, trip_id, case kind when 'payback_in' then -cents else cents end,
  true, happened_on, created_at, id
from public.entries
where kind in ('payback_in', 'payback_out');

-- What is still open with each person, in each trip and outside them (where
-- trip_id is null). It always adds up to person_balances.
--
-- It goes through the moves by date. A payback covers the debts of its own
-- trip, then the oldest ones. What is left of it counts for the next debt.
-- When the two are even, everything before is settled, because debts in both
-- directions then cancel each other.
create function public.open_debts()
returns table (person_id uuid, trip_id uuid, cents bigint)
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  one uuid;
  move record;
  trips uuid[];
  debts bigint[];
  balance bigint;
  -- What was paid before there was a debt for it.
  early bigint;
  rest bigint;
  part bigint;
begin
  for one in select distinct moves.person_id from public.debt_moves as moves loop
    trips := '{}';
    debts := '{}';
    balance := 0;
    early := 0;

    for move in
      select moves.* from public.debt_moves as moves
      where moves.person_id = one
      order by moves.happened_on, moves.created_at, moves.entry_id
    loop
      rest := move.cents;
      balance := balance + rest;

      if move.is_payback then
        for turn in 1..2 loop
          for i in 1..cardinality(debts) loop
            -- First only its own trip, then all of them.
            continue when turn = 1 and (move.trip_id is null or trips[i] is distinct from move.trip_id);
            continue when sign(debts[i]) <> -sign(rest);
            part := sign(rest) * least(abs(rest), abs(debts[i]));
            debts[i] := debts[i] + part;
            rest := rest - part;
          end loop;
        end loop;
        early := early + rest;
      else
        if sign(early) = -sign(rest) then
          part := sign(rest) * least(abs(rest), abs(early));
          early := early + part;
          rest := rest - part;
        end if;
        trips := trips || move.trip_id;
        debts := debts || rest;
      end if;

      if balance = 0 then
        debts := array_fill(0::bigint, array[cardinality(debts)]);
        early := 0;
      end if;
    end loop;

    return query
      select one, open.trip, sum(open.debt)::bigint
      from (
        select * from unnest(trips, debts) as pairs (trip, debt)
        union all
        select null, early
      ) as open
      group by open.trip;
  end loop;
end;
$$;

revoke all on function public.open_debts from public, anon, authenticated, service_role;
grant execute on function public.open_debts to authenticated;

create or replace view public.trip_balances with (security_invoker = true) as
select trip_id, person_id, cents
from public.open_debts()
where trip_id is not null;
