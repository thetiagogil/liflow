import { createClient } from "@/platform/supabase/server";
import type { List, ListKind } from "../domain/list";

const columns =
  "id, kind, name, year, happens_on, list_items(id, name, is_done, planned_cents, real_cents, entry_id, person_id, person:people!list_items_person_fkey(name), entry:entries!list_items_entry_fkey(cents, others_cents))";

async function selectLists(id?: string): Promise<List[]> {
  const supabase = await createClient();
  let query = supabase
    .from("lists")
    .select(columns)
    .order("created_at", { ascending: false })
    // What is still to do comes first.
    .order("is_done", { referencedTable: "list_items" })
    .order("created_at", { referencedTable: "list_items" })
    .order("id", { referencedTable: "list_items" });
  if (id) query = query.eq("id", id);

  const { data, error } = await query;
  if (error) throw error;

  return data.map((row) => ({
    id: row.id,
    kind: row.kind as ListKind,
    name: row.name,
    year: row.year,
    day: row.happens_on,
    items: row.list_items.map((item) => ({
      id: item.id,
      name: item.name,
      isDone: item.is_done,
      personId: item.person_id,
      personName: item.person?.name ?? null,
      plannedCents: item.planned_cents,
      realCents: item.entry
        ? item.entry.cents - item.entry.others_cents
        : item.real_cents,
      entryId: item.entry_id,
    })),
  }));
}

/** Every list, the newest first. */
export function readLists() {
  return selectLists();
}

export async function readList(id: string): Promise<List | undefined> {
  return (await selectLists(id))[0];
}

/** An expense that is not yet what something in a list cost. */
export type FreeExpense = {
  id: string;
  name: string;
  day: string;
  cents: number;
};

/** The last expenses that a gift can still point to. */
export async function readFreeExpenses(): Promise<FreeExpense[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("entries")
    .select(
      "id, note, cents, happened_on, categories(name), list_items!list_items_entry_fkey(id)",
    )
    .eq("kind", "expense")
    .is("list_items", null)
    .order("happened_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;

  return data.map((row) => ({
    id: row.id,
    name: row.note || row.categories?.name || "",
    day: row.happened_on,
    cents: row.cents,
  }));
}
