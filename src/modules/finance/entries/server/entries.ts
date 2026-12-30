import { createClient } from "@/platform/supabase/server";
import type { Entry, EntryKind } from "../domain/entry";

const columns =
  "id, kind, cents, happened_on, account_id, to_account_id, category_id, note, account:accounts!entries_account_fkey(name), to_account:accounts!entries_to_account_fkey(name), categories(name)";

/** The newest entries first. With a day, only the ones of that day. */
export async function readEntries({
  limit,
  day,
}: {
  limit: number;
  day?: string;
}): Promise<Entry[]> {
  const supabase = await createClient();
  let query = supabase.from("entries").select(columns);
  if (day) query = query.eq("happened_on", day);

  const { data, error } = await query
    .order("happened_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;

  return data.map(toEntry);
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
  account_id: string;
  category_id: string | null;
  note: string;
  account: { name: string };
  to_account_id: string | null;
  to_account: { name: string } | null;
  categories: { name: string } | null;
}): Entry {
  return {
    id: row.id,
    kind: row.kind as EntryKind,
    cents: row.cents,
    day: row.happened_on,
    accountId: row.account_id,
    accountName: row.account.name,
    toAccountId: row.to_account_id,
    toAccountName: row.to_account?.name ?? null,
    categoryId: row.category_id,
    categoryName: row.categories?.name ?? null,
    note: row.note,
  };
}
