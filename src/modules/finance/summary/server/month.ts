import { createClient } from "@/platform/supabase/server";

export type Month = {
  spentCents: number;
  receivedCents: number;
  /** What was spent in each category, the biggest first. */
  categories: { id: string | null; name: string | null; cents: number }[];
};

/** What was spent and received in the month that starts on this day. */
export async function readMonth(month: string): Promise<Month> {
  const supabase = await createClient();
  const [totals, names] = await Promise.all([
    supabase
      .from("monthly_totals")
      .select("kind, category_id, cents")
      .eq("month", month),
    supabase.from("categories").select("id, name"),
  ]);
  if (totals.error) throw totals.error;
  if (names.error) throw names.error;

  const rows = totals.data.map(({ kind, category_id, cents }) => ({
    kind,
    id: category_id,
    cents: cents ?? 0,
    name: names.data.find(({ id }) => id === category_id)?.name ?? null,
  }));
  const sum = (kind: string) =>
    rows
      .filter((row) => row.kind === kind)
      .reduce((total, row) => total + row.cents, 0);

  return {
    spentCents: sum("expense"),
    receivedCents: sum("income"),
    categories: rows
      .filter(({ kind }) => kind === "expense")
      .map(({ id, name, cents }) => ({ id, name, cents }))
      .sort((a, b) => b.cents - a.cents),
  };
}
