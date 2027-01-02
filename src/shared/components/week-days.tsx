import { useTranslations } from "next-intl";
import Link from "next/link";
import { addDays, weekdays, weekStart } from "../utils/date";
import { WeekBar } from "./week-bar";

type WeekDaysProps = {
  /** The page they open, such as "/fitness". */
  page: string;
  /** The day that is open. */
  day: string;
  /** Such as "2026-12-30". The days after it don't open. */
  today: string;
  /** The days that already have something. */
  done: string[];
};

/**
 * The seven days of a week in a line, below its `WeekBar`, for the coloured top
 * of a page. Each opens the page on that day.
 */
export function WeekDays({ page, day, today, done }: WeekDaysProps) {
  const t = useTranslations();
  const box =
    "flex min-w-11 flex-col items-center gap-1 rounded-md text-sm text-canvas";
  const circle =
    "flex size-11 items-center justify-center rounded-full text-base font-medium transition-colors";

  return (
    <div className="flex flex-col gap-3">
      <WeekBar {...{ page, day, today }} />
      {/* One line, or more with large text. The circles start and end on the edges. */}
      <ol className="flex flex-wrap justify-between gap-y-2 @3xl:justify-start @3xl:gap-x-6">
        {weekdays.map((name, index) => {
          const date = addDays(weekStart(day), index);
          const isDone = done.includes(date);
          const isOpen = date === day;
          const word = t(`calendar.weekdays.${name}.short`);
          const number = Number(date.slice(8));

          return (
            <li key={date}>
              {date > today ? (
                <span className={box}>
                  {word}
                  <span className={circle}>{number}</span>
                </span>
              ) : (
                <Link
                  href={date === today ? page : `${page}?day=${date}`}
                  aria-current={isOpen ? "date" : undefined}
                  className={box}
                >
                  {word}
                  <span
                    className={`${circle} ${isOpen ? "bg-surface text-accent" : `text-surface hover:bg-accent-strong ${isDone ? "bg-surface/12" : ""}`}`}
                  >
                    {number}
                  </span>
                  {isDone && <span className="sr-only">{t("weeks.done")}</span>}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
