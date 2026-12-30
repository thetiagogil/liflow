import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { EmptyMessage } from "@/shared/components/empty-message";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { showCents } from "@/shared/utils/money";
import { measureGoal, type Goal } from "../domain/goal";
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
    <div className="max-w-2xl">
      <PageHeader
        title={t("title")}
        actions={<GoalEditor modules={modules} />}
      />
      {goals.length > 0 ? (
        <Card title={t("all")}>
          <ul>
            {goals.map((goal) => {
              const { ratio, state, perMonthCents } = measureGoal(goal, today);

              return (
                <ListRow
                  key={goal.id}
                  title={goal.name}
                  detail={[
                    t("of", { amount: showCents(goal.targetCents) }),
                    t(`states.${state}`, { amount: showCents(perMonthCents) }),
                  ].join(", ")}
                  value={showCents(goal.savedCents)}
                  progress={ratio}
                  href={`/goals/${goal.id}`}
                />
              );
            })}
          </ul>
        </Card>
      ) : (
        <EmptyMessage boxed title={t("emptyTitle")} detail={t("emptyDetail")} />
      )}
    </div>
  );
}
