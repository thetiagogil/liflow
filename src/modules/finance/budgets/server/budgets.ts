import { createClient } from "@/platform/supabase/server";
import { monthEnd, monthStart } from "@/shared/utils/date";
import type { ComingRepeat } from "../../repeats/domain/repeat";
import { readComingRepeats } from "../../repeats/server/repeats";
import type { Month } from "../../summary/domain/month";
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
  const supabase = await createClient();
  const [coming, setAside] = await Promise.all([
    readComingRepeats(monthStart(today), lastDay),
    // Goals belong to the whole app, so this only reads their total.
    supabase
      .from("monthly_set_aside")
      .select("cents")
      .eq("month", monthStart(today))
      .maybeSingle(),
  ]);
  if (setAside.error) throw setAside.error;

  const isIncome = ({ repeat }: ComingRepeat) => repeat.type === "income";
  const addUp = (repeats: ComingRepeat[]) =>
    repeats.reduce((sum, { repeat }) => sum + repeat.cents, 0);

  return countFree(
    {
      ...month,
      expectedCents: addUp(coming.filter(isIncome)),
      comingCents: addUp(coming.filter((one) => !isIncome(one))),
      setAsideCents: setAside.data?.cents ?? 0,
    },
    today,
    lastDay,
  );
}
