import { useTranslations } from "next-intl";
import { findWeekday, showShortDay } from "@/shared/utils/date";

/** The day of something, first in its row. */
export function DayMark({ day }: { day: string }) {
  const t = useTranslations("calendar");

  return (
    <span className="flex w-10 shrink-0 flex-col items-center">
      <span className="sr-only">{showShortDay(day)}</span>
      <span aria-hidden="true" className="text-sm text-muted">
        {t(`weekdays.${findWeekday(day)}.short`)}
      </span>
      <span aria-hidden="true" className="font-medium">
        {Number(day.slice(8))}
      </span>
    </span>
  );
}
