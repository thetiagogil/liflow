import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/button";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { TickRow } from "@/shared/components/tick-row";
import { TodayButton } from "@/shared/components/week-bar";
import { WeekDays } from "@/shared/components/week-days";
import {
  addDays,
  capital,
  findWeekday,
  weekdays,
  weekStart,
} from "@/shared/utils/date";
import { showMinutes } from "../../shared/minutes";
import { tickPlanItem } from "../actions/plan";
import { findPlanOn, type Plan } from "../domain/plan";

type PlanPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  /** The day on screen, today or before. */
  day: string;
  /** The week of that day. */
  plan: Plan;
};

/** Plano: what do I want to do each week, and did I do it? */
export function PlanPage({ today, day, plan }: PlanPageProps) {
  const t = useTranslations("body.plan");
  const weekday = useTranslations("calendar.weekdays");
  const planned = findPlanOn(plan, day);
  const showName = (one: string) =>
    capital(weekday(`${findWeekday(one)}.long`));
  // A week before the plan only has empty days.
  const isEmpty =
    plan.items.length === 0 && weekStart(day) === weekStart(today);
  const rest = weekdays
    .map((_, index) => addDays(weekStart(day), index))
    .filter((one) => one > day)
    .map((one) => ({ day: one, items: findPlanOn(plan, one) }))
    .filter(({ items }) => items.length > 0);

  return (
    <div>
      <PageHeader
        title={t("title")}
        actions={
          <>
            <TodayButton page="/fitness/plan" {...{ day, today }} />
            <Button href="/fitness/plan/edit">{t("edit")}</Button>
          </>
        }
      >
        <WeekDays
          page="/fitness/plan"
          {...{ day, today }}
          done={plan.ticks.map((tick) => tick.day)}
        />
      </PageHeader>
      {isEmpty ? (
        <EmptyMessage boxed title={t("emptyTitle")} detail={t("emptyDetail")} />
      ) : (
        <CardGrid>
          <Card
            // The week above has the date.
            title={day === today ? t("today") : showName(day)}
            value={
              planned.length > 0
                ? t("done", {
                    done: planned.filter(({ isDone }) => isDone).length,
                    all: planned.length,
                  })
                : undefined
            }
          >
            {planned.length > 0 ? (
              <ul>
                {planned.map(({ id, title, minutes, isDone }) => (
                  <TickRow
                    // What failed on one day never shows on another.
                    key={`${id} ${day}`}
                    title={title}
                    detail={
                      minutes
                        ? t("detail", { time: showMinutes(minutes) })
                        : undefined
                    }
                    isDone={isDone}
                    onTick={tickPlanItem.bind(null, id, day)}
                  />
                ))}
              </ul>
            ) : (
              <p className="text-muted">{t("nothing")}</p>
            )}
          </Card>
          {rest.length > 0 && (
            <Card title={t("restOfWeek")}>
              <ul>
                {rest.map(({ day: one, items }) => (
                  <ListRow
                    key={one}
                    title={showName(one)}
                    detail={items.map(({ title }) => title).join(", ")}
                    // A day still to come doesn't open.
                    href={
                      one > today
                        ? undefined
                        : one === today
                          ? "/fitness/plan"
                          : `/fitness/plan?day=${one}`
                    }
                  />
                ))}
              </ul>
            </Card>
          )}
        </CardGrid>
      )}
    </div>
  );
}
