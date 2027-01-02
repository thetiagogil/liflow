import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { TodayButton, WeekBar } from "@/shared/components/week-bar";
import { addDays, showDay, weekStart } from "@/shared/utils/date";
import { mealNames, type Meals } from "../../day/domain/day";

type FoodPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  /** Any day of the week on screen. */
  day: string;
  /** What was eaten on each day of the week. */
  meals: Map<string, Meals>;
};

/** Comida: what have I been eating? */
export function FoodPage({ today, day, meals }: FoodPageProps) {
  const t = useTranslations("body");
  const monday = weekStart(day);
  const days = Array.from({ length: 7 }, (_, index) => addDays(monday, index))
    .filter((one) => one <= today && meals.has(one))
    .reverse();

  return (
    <div>
      <PageHeader
        title={t("food.title")}
        actions={<TodayButton page="/fitness/food" {...{ day, today }} />}
      >
        <WeekBar page="/fitness/food" {...{ day, today }} />
      </PageHeader>
      {days.length === 0 && (
        <EmptyMessage
          boxed
          title={t("food.emptyTitle")}
          detail={t("food.emptyDetail")}
        />
      )}
      <CardGrid>
        {days.map((one) => {
          const eaten = meals.get(one);
          return (
            <Card key={one} title={showDay(one)} href={`/fitness?day=${one}`}>
              {eaten && (
                <ul>
                  {mealNames.map(
                    (name) =>
                      eaten[name] && (
                        <ListRow
                          key={name}
                          title={eaten[name]}
                          detail={t(`meals.${name}`)}
                        />
                      ),
                  )}
                </ul>
              )}
            </Card>
          );
        })}
      </CardGrid>
    </div>
  );
}
