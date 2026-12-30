import { useTranslations } from "next-intl";
import { addMonths, monthStart } from "../utils/date";
import { Button } from "./button";

type MonthButtonsProps = {
  /** The page they are on, such as "/calendar". */
  page: string;
  /** The first day of the month on screen. */
  month: string;
  /** Such as "2026-12-30". */
  today: string;
  /** Without months that are still to come. */
  onlyPast?: boolean;
};

/** Go to the month before, the one after, or back to this one. */
export function MonthButtons({
  page,
  month,
  today,
  onlyPast = false,
}: MonthButtonsProps) {
  const t = useTranslations("months");
  const isNow = month === monthStart(today);
  const address = (count: number) =>
    `${page}?month=${addMonths(month, count).slice(0, 7)}`;

  return (
    <>
      <Button look="outline" icon="back" iconOnly href={address(-1)}>
        {t("before")}
      </Button>
      {!(onlyPast && isNow) && (
        <Button look="outline" icon="forward" iconOnly href={address(1)}>
          {t("after")}
        </Button>
      )}
      {!isNow && (
        <Button look="plain" href={page}>
          {t("now")}
        </Button>
      )}
    </>
  );
}
