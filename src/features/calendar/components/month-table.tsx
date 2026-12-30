"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { showMonth, showShortDay } from "@/shared/utils/date";
import { findOnDay, listWeeks, type CalendarItem } from "../domain/month";

type MonthTableProps = {
  today: string;
  /** The first day of the month. */
  month: string;
  items: CalendarItem[];
};

const weekdays = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

/** A month as a table. A day with something goes to its place in the list. */
export function MonthTable({ today, month, items }: MonthTableProps) {
  const t = useTranslations("calendar");

  return (
    <table className="w-full table-fixed border-t-2 border-line text-center">
      <caption className="sr-only">{showMonth(month)}</caption>
      <thead>
        <tr>
          {weekdays.map((day) => (
            <th
              key={day}
              abbr={t(`weekdays.${day}.long`)}
              scope="col"
              className="py-2 text-xs font-semibold text-muted"
            >
              {t(`weekdays.${day}.short`)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {listWeeks(month).map((week, index) => (
          <tr key={index}>
            {week.map((day, place) => (
              <td key={place} className="p-0">
                {day && (
                  <DayCell
                    day={day}
                    month={month}
                    isToday={day === today}
                    items={findOnDay(items, day)}
                  />
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function DayCell({
  day,
  month,
  isToday,
  items,
}: {
  day: string;
  month: string;
  isToday: boolean;
  items: CalendarItem[];
}) {
  const t = useTranslations("calendar");
  const number = Number(day.slice(8));
  const box = `flex min-h-13 flex-col items-center justify-center gap-1 rounded-md ${isToday ? "bg-soft font-semibold text-accent" : ""}`;

  if (items.length === 0) {
    return (
      <span aria-current={isToday ? "date" : undefined} className={box}>
        {number}
        <span className="h-1.5" />
      </span>
    );
  }

  // Something longer is in the list on its first day.
  const first = items[0]!.day;
  const place = items.some((item) => item.day === day)
    ? day
    : first < month
      ? month
      : first;

  // A plain "#" link would break going back from the page of a thing.
  return (
    <Link
      href={`#d${place}`}
      // Next only moves the page. This moves the keyboard too.
      onClick={() => document.getElementById(`d${place}`)?.focus()}
      aria-current={isToday ? "date" : undefined}
      aria-label={t("dayLabel", {
        day: showShortDay(day),
        count: items.length,
      })}
      className={`${box} font-semibold transition-colors hover:bg-soft`}
    >
      {number}
      <span className="flex h-1.5 gap-1">
        {items.slice(0, 3).map((item, index) => (
          <span
            key={index}
            data-module={item.module ?? undefined}
            className="size-1.5 rounded-full bg-module"
          />
        ))}
      </span>
    </Link>
  );
}
