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

  return (
    <div>
      <PageHeader title={t("title")} actions={<AddGoal modules={modules} />} />
      {goals.length > 0 ? (
        <CardGrid layout="many">
          {goals.map((goal) => (
            <GoalCard key={goal.id} {...{ goal, today }} />
          ))}
        </CardGrid>
      ) : (
        <EmptyMessage boxed title={t("emptyTitle")} detail={t("emptyDetail")} />
      )}
    </div>
  );
}

/** How far a goal is. The whole card opens the goal, which has the rest. */
function GoalCard({ goal, today }: { goal: Goal; today: string }) {
  const t = useTranslations("goals");
  const { ratio, state, perMonth } = measureGoal(goal, today);
  const until = t("until", {
    day: showPeriod(goal.targetDay, goal.targetDay),
  });
  const isCounted = goal.kind !== "done";
  const isLate = state === "late";

  return (
    <Card
      title={goal.name}
      href={`/goals/${goal.id}`}
      opensWhole
      value={state === "reached" ? t("finished") : undefined}
    >
      <ul>
        {isCounted ? (
          <ListRow
            title={t("part", {
              reached: showCount(goal, goal.reached),
              target: showAmount(goal, goal.target),
            })}
            detail={
              isLate
                ? t("states.late", { amount: showAmount(goal, perMonth) })
                : until
            }
            isWrong={isLate}
            value={t("percent", { percent: Math.floor(ratio * 100) })}
            progress={ratio}
          />
        ) : (
          <ListRow title={until} />
        )}
      </ul>
    </Card>
  );
}
