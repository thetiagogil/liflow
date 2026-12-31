import { useTranslations } from "next-intl";
import Link from "next/link";
import { addDays, weekdays, weekStart } from "../utils/date";
import { Icon } from "./icon";

type WeekDaysProps = {
  /** The page they open, such as "/body". */
  page: string;
  /** The day that is open. */
  day: string;
  /** Such as "2026-12-30". The days after it don't open. */
  today: string;
  /** The days that already have something. */
  done: string[];
};

/** The seven days of a week in a line. Each opens the page on that day. */
export function WeekDays({ page, day, today, done }: WeekDaysProps) {
  const t = useTranslations();
  const box =
    "flex min-h-16 flex-col items-center justify-center rounded-md py-1 text-sm";

  return (
    // One line, or more with large text.
    <ol className="grid grid-cols-[repeat(auto-fit,minmax(2.25rem,1fr))] gap-1 rounded-lg bg-card p-2 @3xl:gap-2">
      {weekdays.map((name, index) => {
        const date = addDays(weekStart(day), index);
        const isDone = done.includes(date);
        const isOpen = date === day;
        const content = (
          <>
            <span>{t(`calendar.weekdays.${name}.short`)}</span>
            <span className="text-base font-semibold">
              {Number(date.slice(8))}
            </span>
            <span className={`h-5 ${isOpen ? "" : "text-green"}`}>
              {isDone && (
                <>
                  <Icon name="check" />
                  <span className="sr-only">{t("weeks.done")}</span>
                </>
              )}
            </span>
          </>
        );

        return (
          <li key={date} className="min-w-0">
            {date > today ? (
              <span className={`${box} text-muted`}>{content}</span>
            ) : (
              <Link
                href={date === today ? page : `${page}?day=${date}`}
                aria-current={isOpen ? "date" : undefined}
                className={`${box} transition-colors ${isOpen ? "bg-accent text-surface" : "hover:bg-soft"}`}
              >
                {content}
              </Link>
            )}
          </li>
        );
      })}
    </ol>
  );
}
