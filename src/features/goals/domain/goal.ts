import type { ModuleColour } from "@/shared/module";
import { addMonths, monthStart } from "@/shared/utils/date";

/**
 * What a goal counts: money, a number of something, or nothing, when it is only
 * done or not.
 */
export const goalKinds = ["money", "number", "done"] as const;

/** All amounts are in hundredths of what it counts, which are cents for money. */
export type Goal = {
  id: string;
  name: string;
  /** The module it belongs to, if any. */
  module: ModuleColour | null;
  kind: (typeof goalKinds)[number];
  /** What a number counts, such as "livros". */
  unit: string;
  target: number;
  targetDay: string;
  reached: number;
};

/** What was added to a goal, or taken back when it is below zero. */
export type GoalMove = { id: string; amount: number; day: string };

type Progress = {
  /** From 0 to 1. */
  ratio: number;
  state: "reached" | "late" | "going";
  /** What is needed each month to get there in time. */
  perMonth: number;
};

/** How far a goal is. A part of a month doesn't count as one more. */
export function measureGoal(
  { kind, target, targetDay, reached }: Goal,
  today: string,
): Progress {
  const missing = Math.max(0, target - reached);
  const months = Math.max(1, countMonths(targetDay) - countMonths(today));
  const perMonth = Math.ceil(missing / months);

  return {
    ratio: Math.min(1, reached / target),
    state: missing === 0 ? "reached" : targetDay < today ? "late" : "going",
    // "0,9 livros" is easier to read than "0,84 livros".
    perMonth:
      kind === "number" && months > 1
        ? Math.min(missing, Math.ceil(perMonth / 10) * 10)
        : perMonth,
  };
}

/**
 * What a goal has now and at up to three more moments until its date, when the
 * same amount is added every month.
 */
export function forecastGoal(goal: Goal, today: string) {
  const { perMonth } = measureGoal(goal, today);
  const months = Math.max(1, countMonths(goal.targetDay) - countMonths(today));
  const steps = Math.min(3, months);

  return Array.from({ length: steps + 1 }, (_, step) => {
    const after = Math.round((months * step) / steps);

    return {
      month: addMonths(monthStart(today), after),
      amount: Math.min(goal.target, goal.reached + perMonth * after),
    };
  });
}

function countMonths(day: string) {
  return Number(day.slice(0, 4)) * 12 + Number(day.slice(5, 7));
}
