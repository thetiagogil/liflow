import { createClient } from "@/platform/supabase/server";
import type { Track } from "../../agreement/domain/agreement";
import {
  readMedicines,
  readPains,
  readWorkouts,
} from "../../records/server/records";
import { readWeights } from "../../weight/server/weights";
import type { BodyDay, MealName, Meals } from "../domain/day";
import type { Night } from "../domain/night";

/** The nights between two days, the oldest first. */
export async function readNights(
  from: string,
  to: string,
): Promise<(Night & { day: string })[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("nights")
    .select("day, bed_at, woke_at, rested")
    .gte("day", from)
    .lte("day", to)
    .order("day");
  if (error) throw error;

  return data.map((row) => ({
    day: row.day,
    bedAt: row.bed_at?.slice(0, 5) ?? "",
    wokeAt: row.woke_at?.slice(0, 5) ?? "",
    rested: row.rested ? String(row.rested) : "",
  }));
}

/** What was eaten between two days, by day. */
export async function readMeals(
  from: string,
  to: string,
): Promise<Map<string, Meals>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("meals")
    .select("day, meal, eaten")
    .gte("day", from)
    .lte("day", to);
  if (error) throw error;

  const days = new Map<string, Meals>();
  for (const { day, meal, eaten } of data) {
    days.set(day, { ...days.get(day), [meal as MealName]: eaten });
  }
  return days;
}

export async function readDay(day: string): Promise<BodyDay> {
  const [weights, [night], meals, workouts, pains, medicines] =
    await Promise.all([
      readWeights(day, 2),
      readNights(day, day),
      readMeals(day, day),
      readWorkouts(day, day),
      readPains(day, day),
      readMedicines(day, day),
    ]);

  return {
    weight: weights.find((weight) => weight.day === day),
    weightBefore: weights.findLast((weight) => weight.day < day),
    night,
    meals: meals.get(day) ?? {},
    workouts,
    pains,
    medicines,
  };
}

const tables = {
  weight: "weights",
  sleep: "nights",
  food: "meals",
  workouts: "workouts",
  pains: "pains",
  medicines: "medicines",
} as const satisfies Record<Track, string>;

/** The days between two that have one of these logged. */
export async function readLoggedDays(
  from: string,
  to: string,
  tracks: Track[],
): Promise<string[]> {
  const supabase = await createClient();
  const answers = await Promise.all(
    tracks.map((track) =>
      supabase
        .from(tables[track])
        .select("day")
        .gte("day", from)
        .lte("day", to),
    ),
  );
  const days = answers.flatMap(({ data, error }) => {
    if (error) throw error;
    return data.map(({ day }) => day);
  });

  return [...new Set(days)];
}
