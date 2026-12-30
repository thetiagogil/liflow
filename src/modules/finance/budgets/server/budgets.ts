import { createClient } from "@/platform/supabase/server";
import { monthEnd, monthStart } from "@/shared/utils/date";
import { readComingRepeats } from "../../repeats/server/repeats";
import type { Month } from "../../summary/server/month";
import { countFree } from "../domain/free";
import type { Budget } from "../domain/limits";

export async function readBudgets(): Promise<Budget[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("budgets")
    .select("category_id, cents");
  if (error) throw error;

  return data.map((row) => ({ categoryId: row.category_id, cents: row.cents }));
}

/** "Livre este mês" on this day, from what its month has so far. */
export async function readFree(today: string, month: Month) {
  const lastDay = monthEnd(today);
  const coming = await readComingRepeats(monthStart(today), lastDay);
  const comingCents = coming
    .filter(({ repeat }) => repeat.type !== "income")
    .reduce((sum, { repeat }) => sum + repeat.cents, 0);

  return countFree({ ...month, comingCents }, today, lastDay);
}
