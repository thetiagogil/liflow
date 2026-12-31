import { useTranslations } from "next-intl";
import { LineChart } from "@/shared/components/line-chart";
import { addDays, showDay } from "@/shared/utils/date";
import { showCents } from "@/shared/utils/money";

type DaysChartProps = {
  /** The first day of the month. */
  month: string;
  /** What was spent on each day of the month. */
  days: number[];
  /** How many of the days have already come. */
  until: number;
};

/** A line that goes up with what was spent, from the first day to the last. */
export function DaysChart({ month, days, until }: DaysChartProps) {
  const t = useTranslations("finance.summary");
  // An expense can be written for a day that is still to come.
  const count = Math.max(until, days.findLastIndex((cents) => cents > 0) + 1);
  const totals = addUp(days.slice(0, count));
  const all = totals.at(-1) ?? 0;

  return (
    <LineChart
      label={t("chooseDay")}
      points={totals.map((total, day) => ({
        across: (day / (days.length - 1)) * 100,
        up: all > 0 ? (total / all) * 100 : 0,
        name: t("dayAmount", {
          day: showDay(addDays(month, day)),
          amount: showCents(days[day] ?? 0),
        }),
        detail: t("untilDay", { amount: showCents(total) }),
      }))}
    />
  );
}

/** What each day and all the ones before it add up to. */
function addUp(days: number[]) {
  let sum = 0;

  return days.map((cents) => (sum += cents));
}
