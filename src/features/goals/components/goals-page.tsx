import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { showPeriod } from "@/shared/utils/date";
import { showAmount } from "../domain/amount";
import { measureGoal, type Goal } from "../domain/goal";
import type { Habit } from "../domain/habit";
import { GoalForecast } from "./goal-forecast";
import { AddGoal } from "./add-goal";
import type { Areas } from "./area-field";
import { HabitCard } from "./habit-card";

type GoalsPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  goals: Goal[];
  habits: Habit[];
  modules: Areas;
};

/** Objetivos: how are my goals and habits going? */
export function GoalsPage({ today, goals, habits, modules }: GoalsPageProps) {
  const t = useTranslations("goals");
  const goalCards = goals.map((goal) => (
    <GoalCard key={goal.id} {...{ goal, today }} />
  ));
  const habitCards = habits.map((habit) => (
    <HabitCard key={habit.id} {...{ habit, today, modules }} />
  ));

  return (
    <div>
      <PageHeader title={t("title")} actions={<AddGoal modules={modules} />} />
      {goals.length + habits.length > 0 ? (
        <CardGrid>
          {/* With both, each has a side of its own. */}
          {goals.length > 0 && habits.length > 0 ? (
            <>
              <div className="flex flex-col gap-8">{goalCards}</div>
              <div className="flex flex-col gap-8">{habitCards}</div>
            </>
          ) : (
            [...goalCards, ...habitCards]
          )}
        </CardGrid>
      ) : (
        <EmptyMessage boxed title={t("emptyTitle")} detail={t("emptyDetail")} />
      )}
    </div>
  );
}

/** How far a goal is, and how it gets there. The whole card opens it. */
function GoalCard({ goal, today }: { goal: Goal; today: string }) {
  const t = useTranslations("goals");
  const { ratio, state, perMonth } = measureGoal(goal, today);
  const card = {
    title: goal.name,
    href: `/goals/${goal.id}`,
    opensWhole: true,
  };

  if (goal.kind === "done") {
    return (
      <Card {...card} value={state === "reached" ? t("finished") : undefined}>
        <p className={state === "late" ? "text-danger" : "text-muted"}>
          {t("until", { day: showPeriod(goal.targetDay, goal.targetDay) })}
        </p>
      </Card>
    );
  }

  return (
    <Card {...card}>
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-xl font-semibold">
          {showAmount(goal, goal.reached)}
        </span>
        <span className="text-muted">
          {t("of", { amount: showAmount(goal, goal.target) })}
        </span>
      </p>
      <ul>
        <ListRow
          title={t("percent", { percent: Math.floor(ratio * 100) })}
          detail={
            state === "going"
              ? undefined
              : t(`states.${state}`, { amount: showAmount(goal, perMonth) })
          }
          progress={ratio}
        />
      </ul>
      {state === "going" && (
        <>
          <p className="mt-3 text-sm text-muted">
            {t("forecast", { amount: showAmount(goal, perMonth) })}
          </p>
          <GoalForecast {...{ goal, today }} />
        </>
      )}
    </Card>
  );
}
