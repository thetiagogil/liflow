import { useTranslations } from "next-intl";
import { Card } from "@/shared/components/card";
import { CardGrid } from "@/shared/components/card-grid";
import { ConfirmButton } from "@/shared/components/confirm-button";
import { Figure, Figures } from "@/shared/components/figure";
import { ListRow } from "@/shared/components/list-row";
import { PageHeader } from "@/shared/components/page-header";
import { showDay, showPeriod } from "@/shared/utils/date";
import { showCents, showChange } from "@/shared/utils/money";
import { deleteGoal } from "../actions/goals";
import { measureGoal, type Goal, type GoalMove } from "../domain/goal";
import { GoalEditor, type GoalModules } from "./goal-editor";
import { MoveButton } from "./move-button";

type GoalPageProps = {
  /** Such as "2026-12-30". */
  today: string;
  goal: Goal;
  moves: GoalMove[];
  modules: GoalModules;
};

/** One goal: how far it is, and the money set aside for it. */
export function GoalPage({ today, goal, moves, modules }: GoalPageProps) {
  const t = useTranslations();
  const { ratio, state, perMonthCents } = measureGoal(goal, today);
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
              detail={t("goals.deleteDetail")}
              onConfirm={deleteGoal.bind(null, goal.id)}
            >
              {t("goals.delete")}
            </ConfirmButton>
          </>
        }
      />
      <div className="grid gap-4">
        <Figures>
          <Figure name={t("goals.saved")} value={showCents(goal.savedCents)} />
          <Figure
            name={t("goals.target")}
            value={showCents(goal.targetCents)}
          />
          {state === "going" && (
            <Figure
              name={t("goals.perMonth")}
              value={showCents(perMonthCents)}
            />
          )}
        </Figures>
        <CardGrid>
          <Card title={t("goals.progress")}>
            <ul>
              <ListRow
                title={t("goals.percent", {
                  percent: Math.floor(ratio * 100),
                })}
                detail={
                  state === "going"
                    ? undefined
                    : t(`goals.states.${state}`, {
                        amount: showCents(perMonthCents),
                      })
                }
                progress={ratio}
              />
            </ul>
            <div className="mt-3 flex flex-wrap gap-3">
              <MoveButton goalId={goal.id} way="aside" />
              {goal.savedCents > 0 && (
                <MoveButton goalId={goal.id} way="back" />
              )}
            </div>
          </Card>
          {moves.length > 0 && (
            <Card title={t("goals.moves")}>
              <ul>
                {moves.map(({ id, cents, day }) => (
                  <ListRow
                    key={id}
                    title={t(cents > 0 ? "goals.setAside" : "goals.tookBack")}
                    detail={showDay(day)}
                    value={showChange(cents)}
                  />
                ))}
              </ul>
            </Card>
          )}
        </CardGrid>
      </div>
    </div>
  );
}
