import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { showCents } from "@/shared/utils/money";
import { measureGoal, type Goal } from "../domain/goal";
import { GoalForecast } from "./goal-forecast";
import { GoalEditor, type GoalModules } from "./goal-editor";

type GoalsPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  goals: Goal[];
  modules: GoalModules;
};

/** Objetivos: how are my goals going? */
export function GoalsPage({ today, goals, modules }: GoalsPageProps) {
  const t = useTranslations("goals");

  return (
    <div>
      <PageHeader
        title={t("title")}
        actions={<GoalEditor modules={modules} />}
      />
      {goals.length > 0 ? (
        <CardGrid>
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

/** How far a goal is, and how it gets there. The whole card opens it. */
function GoalCard({ goal, today }: { goal: Goal; today: string }) {
  const t = useTranslations("goals");
  const { ratio, state, perMonthCents } = measureGoal(goal, today);

  return (
    <Card title={goal.name} href={`/goals/${goal.id}`} opensWhole>
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-xl font-semibold">
          {showCents(goal.savedCents)}
        </span>
        <span className="text-muted">
          {t("of", { amount: showCents(goal.targetCents) })}
        </span>
      </p>
      <ul>
        <ListRow
          title={t("percent", { percent: Math.floor(ratio * 100) })}
          detail={
            state === "going"
              ? undefined
              : t(`states.${state}`, { amount: showCents(perMonthCents) })
          }
          progress={ratio}
        />
      </ul>
      {state === "going" && (
        <>
          <p className="mt-3 text-sm text-muted">
            {t("forecast", { amount: showCents(perMonthCents) })}
          </p>
          <GoalForecast {...{ goal, today }} />
        </>
      )}
    </Card>
  );
}
