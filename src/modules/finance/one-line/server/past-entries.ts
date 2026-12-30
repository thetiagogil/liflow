import { createClient } from "@/platform/supabase/server";
import type { CategoryKind } from "../../categories/domain/category";
import type { PastEntry } from "../domain/read-line";

/** The last entries with words and a category, each pair only once. */
export async function readPastEntries(): Promise<PastEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("entries")
    .select("note, kind, category_id")
    .neq("note", "")
    .not("category_id", "is", null)
    .order("happened_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) throw error;

  const past = new Map<string, PastEntry>();
  for (const { note, kind, category_id: categoryId } of data) {
    const key = `${categoryId} ${note}`;
    if (!categoryId || past.has(key)) continue;
    past.set(key, { note, kind: kind as CategoryKind, categoryId });
  }

  return [...past.values()];
}
