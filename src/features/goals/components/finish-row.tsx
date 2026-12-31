import { useTranslations } from "next-intl";
import { TickRow } from "@/shared/components/tick-row";
import { finishGoal } from "../actions/goals";
import type { Goal } from "../domain/goal";

/** The box of a goal that is only done or not. */
export function FinishRow({ goal }: { goal: Goal }) {
  const t = useTranslations("goals");

  return (
    <TickRow
      title={t("finished")}
      isDone={goal.reached >= goal.target}
      onTick={finishGoal.bind(null, goal.id)}
    />
  );
}
