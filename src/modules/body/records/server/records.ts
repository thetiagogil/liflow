import { createClient } from "@/platform/supabase/server";
import type { Medicine, Pain, Workout } from "../domain/record";

/** What was trained between two days, the newest first. */
export async function readWorkouts(
  from: string,
  to: string,
): Promise<Workout[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("workouts")
    .select("id, day, name, note, minutes")
    .gte("day", from)
    .lte("day", to)
    .order("day", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;

  return data.map((row) => ({ kind: "workouts", ...row }));
}

/** What hurt between two days, the newest first. */
export async function readPains(from: string, to: string): Promise<Pain[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pains")
    .select("id, day, name, note, score")
    .gte("day", from)
    .lte("day", to)
    .order("day", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;

  return data.map((row) => ({ kind: "pains", ...row }));
}

/** What was taken between two days, the newest first. */
export async function readMedicines(
  from: string,
  to: string,
): Promise<Medicine[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("medicines")
    .select("id, day, name, note, taken_at")
    .gte("day", from)
    .lte("day", to)
    .order("day", { ascending: false })
    .order("taken_at", { ascending: false });
  if (error) throw error;

  return data.map(({ taken_at, ...row }) => ({
    kind: "medicines",
    ...row,
    time: taken_at.slice(0, 5),
  }));
}
