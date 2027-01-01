import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { Figure, Figures } from "@/shared/components/figure";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import {
  addDays,
  showShortDay,
  showWeek,
  weekStart,
} from "@/shared/utils/date";
import {
  averageWeeks,
  showKilos,
  showKilosChange,
  type Weight,
} from "../domain/weight";
import { WeightChart } from "./weight-chart";

/** How many weeks the list has. The line has them all. */
const weeksInList = 12;

type WeightPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  /** The oldest first. */
  weights: Weight[];
};

/** Peso: how is my weight going? */
export function WeightPage({ today, weights }: WeightPageProps) {
  const t = useTranslations("body");
  const first = weights[0];
  const last = weights.at(-1);
  const before = weights.at(-2);

  if (!first || !last) {
    return (
      <div>
        <PageHeader title={t("weight.title")} />
        <EmptyMessage
          boxed
          title={t("weight.emptyTitle")}
          detail={t("weight.emptyDetail")}
          action={<Button href="/fitness">{t("goToDay")}</Button>}
        />
      </div>
    );
  }

  const weeks = averageWeeks(weights);
  const findWeek = (monday: string) =>
    weeks.find((week) => week.monday === monday);
  const thisWeek = findWeek(weekStart(today));
  const lastWeek = findWeek(addDays(weekStart(today), -7));

  return (
    <div>
      <PageHeader
        title={t("weight.title")}
        answer={{
          name: last.day === today ? t("today") : showShortDay(last.day),
          value: showKilos(last.grams),
          detail:
            before &&
            t("weight.dayWeight", {
              day: showShortDay(before.day),
              weight: showKilos(before.grams),
            }),
        }}
        chart={before && <WeightChart weights={weights} />}
      >
        {(thisWeek || before) && (
          <Figures>
            {thisWeek && (
              <Figure
                name={t("weight.thisWeek")}
                value={showKilos(thisWeek.grams)}
                detail={
                  lastWeek &&
                  t("lastWeek", { value: showKilos(lastWeek.grams) })
                }
              />
            )}
            {before && (
              <Figure
                name={t("weight.since", { day: showShortDay(first.day) })}
                value={showKilosChange(last.grams - first.grams)}
                detail={t("weight.startedWith", {
                  weight: showKilos(first.grams),
                })}
              />
            )}
          </Figures>
        )}
      </PageHeader>
      <Card title={t("weight.weeks")}>
        <ul className="grid gap-x-12 @3xl:grid-cols-2 @3xl:*:nth-2:border-t-0">
          {weeks.slice(0, weeksInList).map(({ monday, grams }, index) => {
            const older = weeks[index + 1];
            return (
              <ListRow
                key={monday}
                title={showWeek(monday)}
                detail={
                  older &&
                  t("weight.thanBefore", {
                    change: showKilosChange(grams - older.grams),
                  })
                }
                value={showKilos(grams)}
              />
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
