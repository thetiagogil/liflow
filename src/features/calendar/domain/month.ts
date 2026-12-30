import type { DatedItem, ModuleColour } from "@/shared/module";
import { addDays, monthEnd, monthStart } from "@/shared/utils/date";

/** Something with a date, and the module it comes from, if any. */
export type CalendarItem = DatedItem & { module: ModuleColour | null };

/** The first day of the month in an address such as "2027-01". */
export function readMonthName(text: unknown, today: string): string {
  const isMonth =
    typeof text === "string" && /^20\d\d-(0[1-9]|1[0-2])$/.test(text);

  return isMonth ? `${text}-01` : monthStart(today);
}

/** The weeks of a month, from Monday. A day of another month is null. */
export function listWeeks(firstDay: string): (string | null)[][] {
  const lastDay = monthEnd(firstDay);
  // Sunday is 0, and it is the last day of the week here.
  const before = (new Date(firstDay).getUTCDay() + 6) % 7;
  const weeks: (string | null)[][] = [];

  for (
    let monday = addDays(firstDay, -before);
    monday <= lastDay;
    monday = addDays(monday, 7)
  ) {
    weeks.push(
      Array.from({ length: 7 }, (_, index) => {
        const day = addDays(monday, index);
        return day < firstDay || day > lastDay ? null : day;
      }),
    );
  }

  return weeks;
}

/** What is on a day, also in the middle of something longer. */
export function findOnDay(items: CalendarItem[], day: string) {
  return items.filter(
    (item) => item.day <= day && (item.lastDay ?? item.day) >= day,
  );
}

/**
 * The days of a month that have something, in order. What takes several days
 * is only on the first one, or on the first of the month if it started before.
 */
export function groupByDay(items: CalendarItem[], firstDay: string) {
  const days = new Map<string, CalendarItem[]>();
  for (const item of items) {
    const day = item.day < firstDay ? firstDay : item.day;
    days.set(day, [...(days.get(day) ?? []), item]);
  }

  return [...days]
    .map(([day, all]) => ({ day, items: all }))
    .sort((a, b) => a.day.localeCompare(b.day));
}
