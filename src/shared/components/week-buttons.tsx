import { useTranslations } from "next-intl";
import { addDays, weekStart } from "../utils/date";
import { Button } from "./button";

type WeekButtonsProps = {
  /** The page they are on, such as "/fitness". */
  page: string;
  /** The day on screen, or any day of its week. */
  day: string;
  /** Such as "2026-12-30". No week after this one. */
  today: string;
};

/** Go to the week before, the one after, or back to today. */
export function WeekButtons({ page, day, today }: WeekButtonsProps) {
  const t = useTranslations("weeks");
  const isNow = weekStart(day) === weekStart(today);
  const next = addDays(day, 7);

  return (
    <>
      <Button
        look="soft"
        icon="back"
        iconOnly
        href={`${page}?day=${addDays(day, -7)}`}
      >
        {t("before")}
      </Button>
      {!isNow && (
        <Button
          look="soft"
          icon="forward"
          iconOnly
          href={next < today ? `${page}?day=${next}` : page}
        >
          {t("after")}
        </Button>
      )}
      {/* On its own week, today is already in sight. */}
      {!isNow && (
        <Button look="plain" href={page}>
          {t("now")}
        </Button>
      )}
    </>
  );
}
