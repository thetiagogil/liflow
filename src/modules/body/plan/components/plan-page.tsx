import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { EmptyMessage } from "@/shared/components/empty-message";
import { PageHeader } from "@/shared/components/page-header";
import { TickRow } from "@/shared/components/tick-row";
import { WeekButtons } from "@/shared/components/week-buttons";
import { WeekDays } from "@/shared/components/week-days";
import { showDay } from "@/shared/utils/date";
import { showMinutes } from "../../shared/minutes";
import { tickPlanItem } from "../actions/plan";
import { findPlanOn, type Plan } from "../domain/plan";
import { AddPlanItem } from "./add-plan-item";
import { PlanItemRow } from "./plan-item-row";

type PlanPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  /** The day on screen, today or before. */
  day: string;
  /** The week of that day. */
  plan: Plan;
  /** The plan as it is now. */
  current: Plan;
  logsWorkouts: boolean;
};

/** Plano: what do I want to do each week, and did I do it? */
export function PlanPage({
  today,
  day,
  plan,
  current,
  logsWorkouts,
}: PlanPageProps) {
  const t = useTranslations("body.plan");
  const planned = findPlanOn(plan, day);
  const items = current.items.filter(({ endsOn }) => !endsOn);
  const isEmpty = items.length === 0 && plan.items.length === 0;

  return (
    <div>
      <PageHeader
        title={t("title")}
        actions={
          <>
            <WeekButtons page="/fitness/plan" {...{ day, today }} />
            <AddPlanItem logsWorkouts={logsWorkouts} />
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
            title={showDay(day)}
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
          {items.length > 0 && (
            <Card title={t("everyWeek")}>
              <ul>
                {items.map((item) => (
                  <PlanItemRow key={item.id} {...{ item, logsWorkouts }} />
                ))}
              </ul>
            </Card>
          )}
        </CardGrid>
      )}
    </div>
  );
}
