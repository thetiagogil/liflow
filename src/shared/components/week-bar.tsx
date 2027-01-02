import { useTranslations } from "next-intl";
import { addDays, showWeek, weekStart } from "../utils/date";
import { Button } from "./button";

type WeekBarProps = {
  /** The page they are on, such as "/fitness". */
  page: string;
  /** The day on screen, or any day of its week. */
  day: string;
  /** Such as "2026-12-30". No week after this one. */
  today: string;
};

/**
 * The name of a week between its arrows, for the coloured top of a page. As
 * wide as the seven days of `WeekDays`, which has it too.
 */
export function WeekBar({ page, day, today }: WeekBarProps) {
  const t = useTranslations("weeks");
  const isNow = weekStart(day) === weekStart(today);
  const next = addDays(day, 7);

  return (
    <div className="flex flex-wrap items-center justify-between gap-1 @3xl:max-w-113">
      <Button
        look="soft"
        icon="back"
        iconOnly
        href={`${page}?day=${addDays(day, -7)}`}
      >
        {t("before")}
      </Button>
      {/* With large text, it goes on a line of its own, above the arrows. */}
      <p className="min-w-0 flex-1 text-center font-semibold @max-2xs:order-first @max-2xs:basis-full">
        {isNow ? t("current") : showWeek(day)}
      </p>
      {isNow ? (
        // Keeps the name in the middle.
        <span className="w-11" />
      ) : (
        <Button
          look="soft"
          icon="forward"
          iconOnly
          href={next < today ? `${page}?day=${next}` : page}
        >
          {t("after")}
        </Button>
      )}
    </div>
  );
}

/** Goes back to today, beside the title. On its own week, today is in sight. */
export function TodayButton({ page, day, today }: WeekBarProps) {
  const t = useTranslations("weeks");
  if (weekStart(day) === weekStart(today)) return null;

  return (
    <Button look="soft" href={page}>
      {t("now")}
    </Button>
  );
}
