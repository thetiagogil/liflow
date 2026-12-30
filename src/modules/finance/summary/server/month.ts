import { createClient } from "@/platform/supabase/server";
import { addMonths, monthEnd } from "@/shared/utils/date";
import { compareMonth, monthsBefore, type Month } from "../domain/month";

/** The month that starts on this day, compared with the ones before. */
export async function readMonth(month: string): Promise<Month> {
  const supabase = await createClient();
  const [totals, names] = await Promise.all([
    supabase
      .from("monthly_totals")
      .select("month, kind, category_id, cents")
      .gte("month", addMonths(month, -monthsBefore))
      .lte("month", month),
    supabase.from("categories").select("id, name"),
  ]);
  if (totals.error) throw totals.error;
  if (names.error) throw names.error;

  return compareMonth(
    month,
    totals.data.map((row) => ({
      month: row.month ?? "",
      kind: row.kind ?? "",
      categoryId: row.category_id,
      cents: row.cents ?? 0,
    })),
    new Map(names.data.map(({ id, name }) => [id, name])),
  );
}

/** What was spent on each day of the month, from the first to the last. */
export async function readDays(month: string): Promise<number[]> {
  const supabase = await createClient();
  const lastDay = monthEnd(month);
  const { data, error } = await supabase
    .from("daily_spending")
    .select("day, cents")
    .gte("day", month)
    .lte("day", lastDay);
  if (error) throw error;

  const days = Array.from({ length: Number(lastDay.slice(8)) }, () => 0);
  for (const { day, cents } of data) {
    days[Number(day?.slice(8)) - 1] = cents ?? 0;
  }

  return days;
}
