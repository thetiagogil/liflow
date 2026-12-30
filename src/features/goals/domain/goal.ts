import type { ModuleColour } from "@/shared/module";
import { addMonths, monthStart } from "@/shared/utils/date";

export type Goal = {
  id: string;
  name: string;
  /** The module it belongs to, if any. */
  module: ModuleColour | null;
  targetCents: number;
  targetDay: string;
  savedCents: number;
};

/** Money set aside, or taken back when it is below zero. */
export type GoalMove = { id: string; cents: number; day: string };

type Progress = {
  /** From 0 to 1. */
  ratio: number;
  state: "reached" | "late" | "going";
  /** What is needed each month to get there in time. */
  perMonthCents: number;
};

/** How far a goal is. A part of a month doesn't count as one more. */
export function measureGoal(
  { targetCents, targetDay, savedCents }: Goal,
  today: string,
): Progress {
  const missing = Math.max(0, targetCents - savedCents);
  const months = Math.max(1, countMonths(targetDay) - countMonths(today));

  return {
    ratio: Math.min(1, savedCents / targetCents),
    state: missing === 0 ? "reached" : targetDay < today ? "late" : "going",
    perMonthCents: Math.ceil(missing / months),
  };
}

/**
 * What a goal has now and at up to three more moments until its date, when the
 * same amount is set aside every month.
 */
export function forecastGoal(goal: Goal, today: string) {
  const { perMonthCents } = measureGoal(goal, today);
  const months = Math.max(1, countMonths(goal.targetDay) - countMonths(today));
  const steps = Math.min(3, months);

  return Array.from({ length: steps + 1 }, (_, step) => {
    const after = Math.round((months * step) / steps);

    return {
      month: addMonths(monthStart(today), after),
      cents: Math.min(
        goal.targetCents,
        goal.savedCents + perMonthCents * after,
      ),
    };
  });
}

function countMonths(day: string) {
  return Number(day.slice(0, 4)) * 12 + Number(day.slice(5, 7));
}
