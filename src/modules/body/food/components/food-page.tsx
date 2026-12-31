import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { WeekButtons } from "@/shared/components/week-buttons";
import { addDays, showDay, showWeek, weekStart } from "@/shared/utils/date";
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
    .filter((one) => one <= today)
    .reverse();

  return (
    <div>
      <PageHeader
        title={t("food.title")}
        actions={
          <>
            <p className="text-muted">{showWeek(monday)}</p>
            <WeekButtons page="/body/food" day={day} today={today} />
          </>
        }
      />
      <CardGrid>
        {days.map((one) => {
          const eaten = meals.get(one);
          return (
            <Card key={one} title={showDay(one)} href={`/body?day=${one}`}>
              {eaten ? (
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
              ) : (
                <p className="text-muted">{t("food.nothing")}</p>
              )}
            </Card>
          );
        })}
      </CardGrid>
    </div>
  );
}
