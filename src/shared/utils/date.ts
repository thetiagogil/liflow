import { defaultLocale, timeZone } from "../i18n/config";

/*
 * A day is a text such as "2026-12-30", as the database keeps it. It has no
 * hour, so it is the same day everywhere.
 */

const isoDay = new Intl.DateTimeFormat("en-CA", { timeZone });

const longDay = new Intl.DateTimeFormat(defaultLocale, {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

const shortDay = new Intl.DateTimeFormat(defaultLocale, {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

const period = new Intl.DateTimeFormat(defaultLocale, {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const monthName = new Intl.DateTimeFormat(defaultLocale, {
  month: "long",
  timeZone: "UTC",
});

/** Today in Portugal. */
export function today(now = new Date()): string {
  return isoDay.format(now);
}

/** How many days go from one day to a later one. */
export function daysBetween(from: string, to: string): number {
  return (Date.parse(to) - Date.parse(from)) / 86_400_000;
}

/** The day that comes this many days later. */
export function addDays(day: string, days: number): string {
  return new Date(Date.parse(day) + days * 86_400_000)
    .toISOString()
    .slice(0, 10);
}

export const weekdays = [
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
  "sun",
] as const;

export type Weekday = (typeof weekdays)[number];

export function findWeekday(day: string): Weekday {
  // Sunday is 0, and it is the last day of the week here.
  return weekdays[(new Date(day).getUTCDay() + 6) % 7]!;
}

/** The Monday of the week of this day. */
export function weekStart(day: string): string {
  return addDays(day, -weekdays.indexOf(findWeekday(day)));
}

/** The day in an address such as "2027-01-14". Never one still to come. */
export function readDayName(text: unknown, today: string): string {
  const isDay =
    typeof text === "string" &&
    /^20\d\d-\d\d-\d\d$/.test(text) &&
    !Number.isNaN(Date.parse(text)) &&
    addDays(text, 0) === text;

  return isDay && text < today ? text : today;
}

/** The first day of the month of this day. */
export function monthStart(day: string): string {
  return `${day.slice(0, 8)}01`;
}

/** The last day of the month of this day. */
export function monthEnd(day: string): string {
  // No month is longer than 31 days, so this is a day of the next one.
  return addDays(monthStart(addDays(monthStart(day), 31)), -1);
}

/** The first day of the month in an address such as "2027-01". */
export function readMonthName(text: unknown, today: string): string {
  const isMonth =
    typeof text === "string" && /^20\d\d-(0[1-9]|1[0-2])$/.test(text);

  return isMonth ? `${text}-01` : monthStart(today);
}

/** The first day of the month that comes this many months after another. */
export function addMonths(firstDay: string, months: number): string {
  const date = new Date(firstDay);
  date.setUTCMonth(date.getUTCMonth() + months);

  return date.toISOString().slice(0, 10);
}

/** "2026-12-30" becomes "Quarta, 30 de dezembro", with the year if it's another. */
export function showDay(day: string, thisYear = today().slice(0, 4)): string {
  const text = capital(longDay.format(new Date(day)).replace("-feira", ""));

  return day.startsWith(thisYear) ? text : `${text} de ${day.slice(0, 4)}`;
}

/**
 * "2026-12-30" becomes "qua, 30 dez", for a row of a list. With the year if
 * it's another.
 */
export function showBriefDay(
  day: string,
  thisYear = today().slice(0, 4),
): string {
  const parts = longDay.formatToParts(new Date(day));
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  const text = `${read("weekday").slice(0, 3)}, ${read("day")} ${read("month").slice(0, 3)}`;

  return day.startsWith(thisYear) ? text : `${text} ${day.slice(0, 4)}`;
}

/** Like `showDay`, but the year is only there after half a year, or before it. */
export function showRecentDay(day: string, now = today()): string {
  const isClose = Math.abs(daysBetween(now, day)) < 183;

  return showDay(day, isClose ? day.slice(0, 4) : now.slice(0, 4));
}

/** Two days become "19–22 de janeiro de 2027". */
export function showPeriod(from: string, to: string): string {
  return period.formatRange(new Date(from), new Date(to));
}

/** The week of a day becomes "11–17 de janeiro". */
export function showWeek(day: string): string {
  const monday = weekStart(day);
  const sunday = addDays(monday, 6);

  // A range that crosses into another year always shows both years.
  return monday.slice(0, 4) === sunday.slice(0, 4)
    ? shortDay.formatRange(new Date(monday), new Date(sunday))
    : `${showShortDay(monday)} – ${showShortDay(sunday)}`;
}

/** "2026-12-30" becomes "30 de dezembro". */
export function showShortDay(day: string): string {
  return shortDay.format(new Date(day));
}

/** "2026-12-30" becomes "Dezembro". */
export function showMonth(day: string): string {
  return capital(monthName.format(new Date(day)));
}

export function capital(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
