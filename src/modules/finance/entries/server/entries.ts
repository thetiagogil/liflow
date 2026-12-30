import { createClient } from "@/platform/supabase/server";
import type { Entry, EntryKind } from "../domain/entry";
import { noCategory, type EntryFilters } from "../domain/filters";

// `find_entries` can only be sorted by a column that is asked for.
const columns =
  "id, created_at, kind, cents, others_cents, happened_on, account_id, to_account_id, category_id, note, account:accounts!entries_account_fkey(name), to_account:accounts!entries_to_account_fkey(name), categories(name), person_id, trip_id, person:people!entries_person_fkey(name), splits(person_id, cents)";

/** The database gives at most this many rows at a time. */
const mostRows = 1000;

/** The newest entries that match the filters, up to `limit`. */
export async function readEntries({
  limit,
  filters = {},
}: {
  limit: number;
  filters?: EntryFilters;
}): Promise<Entry[]> {
  const supabase = await createClient();
  const entries: Entry[] = [];

  while (entries.length < limit) {
    const start = entries.length;
    const size = Math.min(limit - start, mostRows);
    const { data, error } = await supabase
      .rpc("find_entries", toArguments(filters))
      .select(columns)
      .order("happened_on", { ascending: false })
      .order("created_at", { ascending: false })
      .order("id")
      .range(start, start + size - 1);
    if (error) throw error;

    entries.push(...data.map(toEntry));
    if (data.length < size) break;
  }

  return entries;
}

/** What belongs to a trip, the newest first. */
export async function readTripEntries(tripId: string): Promise<Entry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("entries")
    .select(columns)
    .eq("trip_id", tripId)
    .order("happened_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(mostRows);
  if (error) throw error;

  return data.map(toEntry);
}

export type EntryTotals = {
  found: number;
  spentCents: number;
  receivedCents: number;
  movedCents: number;
  /** What investments won, less what they lost. */
  gainedCents: number;
};

/** What all the entries that match add up to, also the ones not on screen. */
export async function readTotals(filters: EntryFilters): Promise<EntryTotals> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .rpc("total_entries", toArguments(filters))
    .single();
  if (error) throw error;

  return {
    found: data.found,
    spentCents: data.spent_cents,
    receivedCents: data.received_cents,
    movedCents: data.moved_cents,
    gainedCents: data.gained_cents,
  };
}

function toArguments(filters: EntryFilters) {
  const { words, account, category, kind, from, to } = filters;

  return {
    words,
    in_account: account,
    in_category: category === noCategory ? undefined : category,
    without_category: category === noCategory,
    of_kind: kind,
    first_day: from,
    last_day: to,
  };
}

export async function readEntry(id: string): Promise<Entry | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("entries")
    .select(columns)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;

  return data && toEntry(data);
}

/** Whether the person said they spent nothing on this day. */
export async function isQuietDay(day: string): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quiet_days")
    .select("day")
    .eq("day", day);
  if (error) throw error;

  return data.length > 0;
}

function toEntry(row: {
  id: string;
  kind: string;
  cents: number;
  happened_on: string;
  others_cents: number;
  account_id: string | null;
  person_id: string | null;
  trip_id: string | null;
  person: { name: string } | null;
  splits: { person_id: string; cents: number }[];
  category_id: string | null;
  note: string;
  account: { name: string } | null;
  to_account_id: string | null;
  to_account: { name: string } | null;
  categories: { name: string } | null;
}): Entry {
  return {
    id: row.id,
    kind: row.kind as EntryKind,
    cents: row.cents,
    ownCents: row.cents - row.others_cents,
    day: row.happened_on,
    accountId: row.account_id,
    accountName: row.account?.name ?? null,
    personId: row.person_id,
    personName: row.person?.name ?? null,
    tripId: row.trip_id,
    splits: row.splits.map((share) => ({
      personId: share.person_id,
      cents: share.cents,
    })),
    toAccountId: row.to_account_id,
    toAccountName: row.to_account?.name ?? null,
    categoryId: row.category_id,
    categoryName: row.categories?.name ?? null,
    note: row.note,
  };
}
