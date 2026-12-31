import { useTranslations } from "next-intl";
import { LineChart } from "@/shared/components/line-chart";
import { daysBetween, showShortDay } from "@/shared/utils/date";
import { showKilos, showKilosChange, type Weight } from "../domain/weight";

/** Room above and below the line, in grams, so it never touches an edge. */
const room = 500;

type WeightChartProps = {
  /** At least two, the oldest first. */
  weights: Weight[];
};

/** The weight of every day that has one. The other days take their place too. */
export function WeightChart({ weights }: WeightChartProps) {
  const t = useTranslations("body.weight");
  const first = weights[0]!;
  const all = weights.map(({ grams }) => grams);
  const lowest = Math.min(...all) - room;
  const height = Math.max(...all) + room - lowest;
  const days = daysBetween(first.day, weights.at(-1)!.day);

  return (
    <LineChart
      label={t("chooseDay")}
      points={weights.map(({ day, grams }) => ({
        across: (daysBetween(first.day, day) / days) * 100,
        up: ((grams - lowest) / height) * 100,
        name: t("dayWeight", {
          day: showShortDay(day),
          weight: showKilos(grams),
        }),
        detail: t("sinceStart", {
          change: showKilosChange(grams - first.grams),
        }),
      }))}
    />
  );
}
