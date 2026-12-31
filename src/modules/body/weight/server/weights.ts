import { createClient } from "@/platform/supabase/server";
import type { Weight } from "../domain/weight";

/** The last weights until a day, the oldest first. */
export async function readWeights(
  until: string,
  limit = 1000,
): Promise<Weight[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("weights")
    .select("day, grams")
    .lte("day", until)
    .order("day", { ascending: false })
    .limit(limit);
  if (error) throw error;

  return data.reverse();
}
