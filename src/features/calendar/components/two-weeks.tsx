import { useTranslations } from "next-intl";
import { addDays, findWeekday, showShortDay } from "@/shared/utils/date";
import { findOnDay, type CalendarItem } from "../domain/month";
import { DayItem } from "./day-item";

type TwoWeeksProps = {
  /** The first of the 14 days, such as "2026-12-30". */
  today: string;
  items: CalendarItem[];
};

/** Today and the 13 days after it, with what each one has. */
export function TwoWeeks({ today, items }: TwoWeeksProps) {
  const t = useTranslations("calendar");

  return (
    <ol className="grid auto-rows-fr grid-cols-7 gap-2">
      {Array.from({ length: 14 }, (_, index) => addDays(today, index)).map(
        (day) => (
          <li
            key={day}
            className={`flex min-h-36 min-w-0 flex-col rounded-md bg-surface p-2 ${day === today ? "ring-2 ring-accent" : ""}`}
          >
            <span className="px-2 text-xs text-muted">
              {t(`weekdays.${findWeekday(day)}.short`)}
            </span>
            <span className="mb-2 px-2 font-semibold">
              <span className="sr-only">{showShortDay(day)}</span>
              <span aria-hidden="true">{Number(day.slice(8))}</span>
            </span>
            <span className="flex flex-col gap-1">
              {findOnDay(items, day).map((item, index) => (
                <DayItem key={index} {...item} />
              ))}
            </span>
          </li>
        ),
      )}
    </ol>
  );
}
