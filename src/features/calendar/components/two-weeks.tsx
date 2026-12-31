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
    <ol className="grid grid-cols-7 gap-x-1 gap-y-4 @5xl:grid-cols-14">
      {Array.from({ length: 14 }, (_, index) => addDays(today, index)).map(
        (day) => {
          const found = findOnDay(items, day);
          const look =
            day === today
              ? "bg-accent text-surface"
              : found.length > 0
                ? "bg-canvas text-accent"
                : "";

          return (
            <li key={day} className="flex min-w-0 flex-col items-center gap-1">
              <span className="text-sm text-muted">
                {t(`weekdays.${findWeekday(day)}.short`)}
              </span>
              <span
                className={`flex size-11 items-center justify-center rounded-full font-medium ${look}`}
              >
                <span className="sr-only">{showShortDay(day)}</span>
                <span aria-hidden="true">{Number(day.slice(8))}</span>
              </span>
              {found.map((item, index) => (
                <DayItem key={index} {...item} />
              ))}
            </li>
          );
        },
      )}
    </ol>
  );
}
