"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { showMonth, showShortDay, weekdays } from "@/shared/utils/date";
import { findOnDay, listWeeks, type CalendarItem } from "../domain/month";
import { DayItem } from "./day-item";

type MonthTableProps = {
  today: string;
  /** The first day of the month. */
  month: string;
  items: CalendarItem[];
};

/**
 * A month as a table. With room, each day has its things inside. If not, it has
 * a dot for each, and goes to its place in the list.
 */
export function MonthTable({ today, month, items }: MonthTableProps) {
  const t = useTranslations("calendar");

  return (
    <table // A bit wider than the page, so its first and last circle are level with it.
      className="-mx-2 h-full w-[calc(100%+1rem)] table-fixed border-separate border-spacing-0 text-center @3xl:mx-0 @3xl:w-full @3xl:overflow-hidden @3xl:rounded-lg @3xl:border @3xl:border-line @3xl:text-left"
    >
      <caption className="sr-only">{showMonth(month)}</caption>
      <thead>
        <tr>
          {weekdays.map((day) => (
            <th
              key={day}
              abbr={t(`weekdays.${day}.long`)}
              scope="col"
              className="py-2 text-sm font-medium text-muted @3xl:bg-canvas @3xl:px-3 @3xl:text-ink"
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
              <td
                key={place}
                className="p-0 @3xl:h-29 @3xl:border-t @3xl:border-line @3xl:p-1 @3xl:align-top @3xl:not-first:border-l"
              >
                {day && (
                  <>
                    <div className="@3xl:hidden">
                      <DayCell
                        day={day}
                        month={month}
                        isToday={day === today}
                        items={findOnDay(items, day)}
                      />
                    </div>
                    <div className="hidden @3xl:block">
                      <WideDay
                        day={day}
                        isToday={day === today}
                        items={findOnDay(items, day)}
                      />
                    </div>
                  </>
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

type DayProps = { day: string; isToday: boolean; items: CalendarItem[] };

function WideDay({ day, isToday, items }: DayProps) {
  return (
    <>
      <span
        aria-current={isToday ? "date" : undefined}
        className={`mb-1 flex h-7 min-w-7 items-center justify-center rounded-full text-sm font-medium ${isToday ? "ml-0.5 w-7 bg-accent text-surface" : "w-fit px-2"}`}
      >
        {Number(day.slice(8))}
      </span>
      <span className="flex flex-col gap-1">
        {items.map((item, index) => (
          <DayItem key={index} {...item} />
        ))}
      </span>
    </>
  );
}

function DayCell({ day, month, isToday, items }: DayProps & { month: string }) {
  const t = useTranslations("calendar");
  const number = Number(day.slice(8));
  const box = "mx-auto flex min-h-13 max-w-13 flex-col items-center gap-1";
  const circle = `flex size-9 items-center justify-center rounded-full ${isToday ? "bg-accent font-medium text-surface" : items.length > 0 ? "bg-canvas font-medium text-accent" : ""}`;

  if (items.length === 0) {
    return (
      <span aria-current={isToday ? "date" : undefined} className={box}>
        <span className={circle}>{number}</span>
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
      className={box}
    >
      <span className={circle}>{number}</span>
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
