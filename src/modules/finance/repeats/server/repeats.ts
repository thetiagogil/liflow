import { cache } from "react";
import { createClient } from "@/platform/supabase/server";
import type { ComingRepeat, Repeat, RepeatStep } from "../domain/repeat";

/** Everything that repeats, the next one first. */
export const readRepeats = cache(async (): Promise<Repeat[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("repeats")
    .select(
      "id, kind, is_subscription, name, cents, account_id, category_id, every, next_on",
    )
    .order("next_on")
    .order("name");
  if (error) throw error;

  return data.map((row) => ({
    id: row.id,
    type:
      row.kind === "income"
        ? "income"
        : row.is_subscription
          ? "subscription"
          : "bill",
    name: row.name,
    cents: row.cents,
    accountId: row.account_id,
    categoryId: row.category_id,
    every: row.every as RepeatStep,
    nextDay: row.next_on,
  }));
});

/** Every date still to come between two days, in order. */
export async function readComingRepeats(
  firstDay: string,
  lastDay: string,
): Promise<ComingRepeat[]> {
  const supabase = await createClient();
  const [repeats, days] = await Promise.all([
    readRepeats(),
    supabase
      .rpc("coming_repeats", { first_day: firstDay, last_day: lastDay })
      .order("day"),
  ]);
  if (days.error) throw days.error;

  return days.data.flatMap(({ repeat_id, day }) => {
    const repeat = repeats.find(({ id }) => id === repeat_id);

    return repeat ? [{ repeat, day }] : [];
  });
}
