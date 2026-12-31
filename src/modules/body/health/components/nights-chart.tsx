import { useTranslations } from "next-intl";
import { addDays, weekdays } from "@/shared/utils/date";
import { countSleep, type Night } from "../../day/domain/night";
import { showMinutes } from "../../shared/minutes";

type NightsChartProps = {
  /** The first day of the week. */
  monday: string;
  nights: (Night & { day: string })[];
};

/** How long each night of a week was. The words say what the bars do. */
export function NightsChart({ monday, nights }: NightsChartProps) {
  const t = useTranslations();
  const minutes = weekdays.map((_, index) => {
    const night = nights.find(({ day }) => day === addDays(monday, index));
    return night ? countSleep(night) : null;
  });
  // A short night looks short, also in a week of short nights.
  const longest = Math.max(8 * 60, ...minutes.map((one) => one ?? 0));

  return (
    <ol className="grid grid-cols-7 gap-1 @3xl:gap-4">
      {weekdays.map((name, index) => {
        const slept = minutes[index] ?? null;
        return (
          <li
            key={name}
            className="flex min-w-0 flex-col items-center gap-1 text-center text-xs text-muted"
          >
            <span className="flex grow items-end font-semibold text-ink">
              {slept === null ? (
                <>
                  <span aria-hidden="true">–</span>
                  <span className="sr-only">{t("body.health.noNight")}</span>
                </>
              ) : (
                showMinutes(slept)
              )}
            </span>
            <span
              aria-hidden="true"
              className="flex h-24 w-full items-end border-b border-edge"
            >
              <span
                className="w-full rounded-t-md bg-body"
                style={{ height: `${((slept ?? 0) / longest) * 100}%` }}
              />
            </span>
            {t(`calendar.weekdays.${name}.short`)}
          </li>
        );
      })}
    </ol>
  );
}
