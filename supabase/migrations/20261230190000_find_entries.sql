-- So that "almoco" also finds "Almoço".
create extension if not exists unaccent with schema extensions;

-- The entries that match every filter that is given. It runs as the person who
-- asks, so the row rules of the tables still hold.
create function public.find_entries(
  words text default null,
  in_account uuid default null,
  in_category uuid default null,
  without_category boolean default false,
  of_kind text default null,
  first_day date default null,
  last_day date default null
)
returns setof public.entries
language sql
stable
security invoker
set search_path = ''
as $$
  select entries.*
  from public.entries
  left join public.categories on categories.id = entries.category_id
  where (in_account is null or in_account in (entries.account_id, entries.to_account_id))
    and (in_category is null or entries.category_id = in_category)
    and (not without_category or (entries.category_id is null and entries.kind <> 'transfer'))
    and (of_kind is null or entries.kind = of_kind)
    and (first_day is null or entries.happened_on >= first_day)
    and (last_day is null or entries.happened_on <= last_day)
    and (
      words is null
      or strpos(
        lower(extensions.unaccent(entries.note || ' ' || coalesce(categories.name, ''))),
        lower(extensions.unaccent(btrim(words)))
      ) > 0
    );
$$;

-- How many they are, and what they add up to.
create function public.total_entries(
  words text default null,
  in_account uuid default null,
  in_category uuid default null,
  without_category boolean default false,
  of_kind text default null,
  first_day date default null,
  last_day date default null
)
returns table (found bigint, spent_cents bigint, received_cents bigint, moved_cents bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    count(*),
    coalesce(sum(cents) filter (where kind = 'expense'), 0)::bigint,
    coalesce(sum(cents) filter (where kind = 'income'), 0)::bigint,
    coalesce(sum(cents) filter (where kind = 'transfer'), 0)::bigint
  from public.find_entries(
    words, in_account, in_category, without_category, of_kind, first_day, last_day
  );
$$;

revoke all on function public.find_entries, public.total_entries
  from public, anon, authenticated, service_role;
grant execute on function public.find_entries, public.total_entries to authenticated;
