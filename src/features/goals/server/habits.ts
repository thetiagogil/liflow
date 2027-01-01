import { createClient } from "@/platform/supabase/server";
import type { ModuleColour } from "@/shared/module";
import { addDays, weekStart } from "@/shared/utils/date";
import type { Habit } from "../domain/habit";

/** A year is enough to say how many weeks in a row. */
const weeksBefore = 52;

/** Every habit, the oldest first, with this week and the ones before. */
export async function readHabits(today: string): Promise<Habit[]> {
  const supabase = await createClient();
  const monday = weekStart(today);
  const [habits, ticks, weeks] = await Promise.all([
    supabase
      .from("habits")
      .select("id, name, module, times")
      .order("created_at")
      .order("name"),
    supabase.from("habit_ticks").select("habit_id, day").gte("day", monday),
    supabase
      .from("habit_weeks")
      .select("habit_id, monday, done")
      .lt("monday", monday)
      .gte("monday", addDays(monday, -7 * weeksBefore))
      .order("monday", { ascending: false }),
  ]);
  if (habits.error) throw habits.error;
  if (ticks.error) throw ticks.error;
  if (weeks.error) throw weeks.error;

  return habits.data.map((row) => ({
    id: row.id,
    name: row.name,
    module: row.module as ModuleColour | null,
    times: row.times,
    days: ticks.data
      .filter(({ habit_id }) => habit_id === row.id)
      .map(({ day }) => day),
    fullWeeks: weeks.data
      .filter(({ habit_id, done }) => habit_id === row.id && done! >= row.times)
      .map((week) => week.monday!),
  }));
}
