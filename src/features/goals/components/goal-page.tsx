import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { ConfirmButton } from "@/shared/components/confirm-button";
import { Figure, Figures } from "@/shared/components/figure";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { showBriefDay, showPeriod } from "@/shared/utils/date";
import { deleteGoal } from "../actions/goals";
import { showAmount, showMove } from "../domain/amount";
import { measureGoal, type Goal, type GoalMove } from "../domain/goal";
import type { Areas } from "./area-field";
import { FinishRow } from "./finish-row";
import { GoalEditor } from "./goal-editor";
import { GoalForecast } from "./goal-forecast";
import { MoveButton } from "./move-button";

type GoalPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  goal: Goal;
  moves: GoalMove[];
  modules: Areas;
};

/** One goal: how far it is, how it gets there, and what was added to it. */
export function GoalPage({ today, goal, moves, modules }: GoalPageProps) {
  const t = useTranslations();
  const counted = goal.kind === "money" ? "money" : "number";
  const { ratio, state, perMonth } = measureGoal(goal, today);
  const area = modules.find(({ colour }) => colour === goal.module);

  return (
    <div>
      <PageHeader
        back={{ label: t("goals.title"), href: "/goals" }}
        title={goal.name}
        detail={[
          t("goals.until", {
            day: showPeriod(goal.targetDay, goal.targetDay),
          }),
          area && t(area.name),
        ]
          .filter(Boolean)
          .join(", ")}
        actions={
          <>
            <GoalEditor {...{ modules, goal }} />
            <ConfirmButton
              title={t("goals.deleteTitle")}
              detail={t(
                goal.kind === "money"
                  ? "goals.deleteDetail"
                  : "goals.deleteOther",
              )}
              onConfirm={deleteGoal.bind(null, goal.id)}
            >
              {t("goals.delete")}
            </ConfirmButton>
          </>
        }
        answer={
          goal.kind === "done"
            ? undefined
            : {
                name: t(`goals.counts.${counted}.reached`),
                value: showAmount(goal, goal.reached),
              }
        }
        keepsTitle
      >
        {goal.kind !== "done" && (
          <Figures>
            <Figure
              name={t(
                goal.kind === "money" ? "goals.target" : "goals.targetNumber",
              )}
              value={showAmount(goal, goal.target)}
            />
            {state === "going" && (
              <Figure
                name={t("goals.perMonth")}
                value={showAmount(goal, perMonth)}
              />
            )}
          </Figures>
        )}
      </PageHeader>
      <CardGrid>
        <Card title={t("goals.progress")}>
          {goal.kind === "done" ? (
            <ul>
              <FinishRow goal={goal} />
            </ul>
          ) : (
            <>
              <ul>
                <ListRow
                  title={t("goals.percent", {
                    percent: Math.floor(ratio * 100),
                  })}
                  detail={
                    state === "going"
                      ? undefined
                      : t(`goals.states.${state}`, {
                          amount: showAmount(goal, perMonth),
                        })
                  }
                  progress={ratio}
                />
              </ul>
              <div className="mt-3 flex flex-wrap gap-3">
                <MoveButton goal={goal} way="aside" />
                {goal.reached > 0 && <MoveButton goal={goal} way="back" />}
              </div>
            </>
          )}
        </Card>
        {goal.kind !== "done" && state === "going" && (
          <Card title={t("goals.forecast")}>
            <GoalForecast {...{ goal, today }} />
          </Card>
        )}
        {goal.kind !== "done" && moves.length > 0 && (
          <Card title={t("goals.moves")}>
            <ul>
              {moves.map(({ id, amount, day }) => (
                <ListRow
                  key={id}
                  title={t(
                    `goals.counts.${counted}.${amount > 0 ? "added" : "removed"}`,
                  )}
                  detail={showBriefDay(day)}
                  value={showMove(goal, amount)}
                />
              ))}
            </ul>
          </Card>
        )}
      </CardGrid>
    </div>
  );
}
