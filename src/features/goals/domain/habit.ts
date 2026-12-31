import type { ModuleColour } from "@/shared/module";
import { addDays, daysBetween, weekStart } from "@/shared/utils/date";

export type Habit = {
  id: string;
  name: string;
  /** The module it belongs to, if any. */
  module: ModuleColour | null;
  /** How many days a week, from 1 to 7. */
  times: number;
  /** The days of this week it was done. */
  days: string[];
  /** The mondays of the weeks before in which it was done enough. */
  fullWeeks: string[];
};

type Progress = {
  isDone: boolean;
  /** Whether the week still needs it, or it was done today. */
  isOpen: boolean;
  /** Whether today can't be skipped, done or not. */
  isForToday: boolean;
  /** How many weeks in a row it was done enough. */
  streak: number;
};

/** How a habit is going. The week that is open only counts once it is full. */
export function measureHabit(
  { times, days, fullWeeks }: Habit,
  today: string,
): Progress {
  const monday = weekStart(today);
  const isDone = days.includes(today);
  const missing = times - days.filter((day) => day !== today).length;
  const daysLeft = 7 - daysBetween(monday, today);

  let streak = days.length >= times ? 1 : 0;
  let week = addDays(monday, -7);
  while (fullWeeks.includes(week)) {
    streak += 1;
    week = addDays(week, -7);
  }

  return {
    isDone,
    isOpen: isDone || missing > 0,
    isForToday: missing >= daysLeft,
    streak,
  };
}
