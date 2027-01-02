import { createClient } from "@/platform/supabase/server";
import { weekdays } from "@/shared/utils/date";
import type { Plan } from "../domain/plan";

/** What was planned and done between two days, in the order it was added. */
export async function readPlan(from: string, to: string): Promise<Plan> {
  const supabase = await createClient();
  const [items, ticks] = await Promise.all([
    supabase
      .from("plan_items")
      .select("id, title, days, minutes, starts_on, ends_on, created_at")
      .lte("starts_on", to)
      .or(`ends_on.is.null,ends_on.gte.${from}`)
      .order("created_at")
      .order("id"),
    supabase
      .from("plan_ticks")
      .select("item_id, day")
      .gte("day", from)
      .lte("day", to),
  ]);
  if (items.error) throw items.error;
  if (ticks.error) throw ticks.error;

  return {
    items: items.data.map((row) => ({
      id: row.id,
      title: row.title,
      days: weekdays.filter((day) => row.days.includes(day)),
      minutes: row.minutes,
      addedAt: row.created_at,
      startsOn: row.starts_on,
      endsOn: row.ends_on,
    })),
    ticks: ticks.data.map((row) => ({ itemId: row.item_id, day: row.day })),
  };
}
