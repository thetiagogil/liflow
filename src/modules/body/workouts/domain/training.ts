import { weekStart } from "@/shared/utils/date";
import type { Workout } from "../../records/domain/record";

export function sumMinutes(workouts: Workout[]): number {
  return workouts.reduce((sum, { minutes }) => sum + minutes, 0);
}

/** The weeks that have a workout, in the order the workouts come. */
export function groupByWeek(workouts: Workout[]) {
  const weeks = new Map<string, Workout[]>();
  for (const workout of workouts) {
    const monday = weekStart(workout.day);
    weeks.set(monday, [...(weeks.get(monday) ?? []), workout]);
  }

  return [...weeks].map(([monday, all]) => ({ monday, workouts: all }));
}

/** What was done for the longest, first. "corrida" and "Corrida" are one. */
export function rankWorkouts(workouts: Workout[]) {
  const names = new Map<string, Workout[]>();
  for (const workout of workouts) {
    const key = workout.name.toLowerCase();
    names.set(key, [...(names.get(key) ?? []), workout]);
  }

  return [...names.values()]
    .map((all) => ({
      name: all[0]!.name,
      count: all.length,
      minutes: sumMinutes(all),
    }))
    .sort((a, b) => b.minutes - a.minutes);
}
