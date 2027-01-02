import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { showPeriod } from "@/shared/utils/date";
import { showAmount, showCount } from "../domain/amount";
import { measureGoal, type Goal } from "../domain/goal";
import { AddGoal } from "./add-goal";
import type { Areas } from "./area-field";

type GoalsPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  goals: Goal[];
  modules: Areas;
};

/** Objetivos: how far is each goal? */
export function GoalsPage({ today, goals, modules }: GoalsPageProps) {
  const t = useTranslations("goals");

  const isReached = (goal: Goal) =>
    measureGoal(goal, today).state === "reached";
  const groups = [
    {
      title: t("open"),
      goals: goals.filter((goal) => !isReached(goal)),
    },
    { title: t("reached"), goals: goals.filter(isReached) },
  ].filter((group) => group.goals.length > 0);

  return (
    <div>
      <PageHeader
        narrow
        title={t("title")}
        actions={<AddGoal modules={modules} />}
      />
      {groups.length > 0 ? (
        <CardGrid layout="one">
          {groups.map((group) => (
            <Card key={group.title} title={group.title}>
              <ul>
                {group.goals.map((goal) => (
                  <GoalRow key={goal.id} {...{ goal, today }} />
                ))}
              </ul>
            </Card>
          ))}
        </CardGrid>
      ) : (
        <EmptyMessage boxed title={t("emptyTitle")} detail={t("emptyDetail")} />
      )}
    </div>
  );
}

/** How far a goal is. It opens the goal, which has the rest. */
function GoalRow({ goal, today }: { goal: Goal; today: string }) {
  const t = useTranslations("goals");
  const { ratio, state, perMonth } = measureGoal(goal, today);
  const isCounted = goal.kind !== "done";
  const isLate = state === "late";
  const when =
    isLate && isCounted
      ? t("states.late", { amount: showAmount(goal, perMonth) })
      : t("until", { day: showPeriod(goal.targetDay, goal.targetDay) });
  const part = t("part", {
    reached: showCount(goal, goal.reached),
    target: showAmount(goal, goal.target),
  });

  return (
    <ListRow
      title={goal.name}
      detail={isCounted ? `${part}, ${lowerFirst(when)}` : when}
      isWrong={isLate}
      value={
        isCounted
          ? t("percent", { percent: Math.floor(ratio * 100) })
          : undefined
      }
      progress={isCounted ? ratio : undefined}
      href={`/goals/${goal.id}`}
    />
  );
}

const lowerFirst = (text: string) =>
  text.charAt(0).toLowerCase() + text.slice(1);
