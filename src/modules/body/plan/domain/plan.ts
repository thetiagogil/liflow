import { findWeekday, weekdays, type Weekday } from "@/shared/utils/date";

/** Something to do every week. */
export type PlanItem = {
  id: string;
  title: string;
  days: Weekday[];
  /** Only a workout has them. */
  minutes: number | null;
  startsOn: string;
  /** The last day it counts for, when it was changed or taken out. */
  endsOn: string | null;
};

export type Plan = {
  items: PlanItem[];
  /** What was done, and on which day. */
  ticks: { itemId: string; day: string }[];
};

/** What the plan has for one day, done or not. */
export function findPlanOn({ items, ticks }: Plan, day: string) {
  return items
    .filter(
      ({ days, startsOn, endsOn }) =>
        startsOn <= day &&
        (!endsOn || day <= endsOn) &&
        days.includes(findWeekday(day)),
    )
    .map((item) => ({
      ...item,
      isDone: ticks.some((tick) => tick.itemId === item.id && tick.day === day),
    }));
}

/**
 * The first and the last of three or more days that follow each other, also
 * from Sunday to Monday, or null when they don't.
 */
export function findRange(days: Weekday[]): [Weekday, Weekday] | null {
  if (days.length < 3) return null;
  const after = (day: Weekday, count: number) =>
    weekdays[(weekdays.indexOf(day) + count) % weekdays.length]!;
  const first = days.find((day) =>
    days.every((_, index) => days.includes(after(day, index))),
  );

  return first ? [first, after(first, days.length - 1)] : null;
}
