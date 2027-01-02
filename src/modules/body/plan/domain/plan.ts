import { findWeekday, type Weekday } from "@/shared/utils/date";

/** Something to do every week. */
export type PlanItem = {
  id: string;
  title: string;
  days: Weekday[];
  /** Only a workout has them. */
  minutes: number | null;
  /** When it was first added, which stays the same when it changes. */
  addedAt: string;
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
