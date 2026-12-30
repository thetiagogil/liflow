import type { ModuleColour } from "@/shared/module";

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

function countMonths(day: string) {
  return Number(day.slice(0, 4)) * 12 + Number(day.slice(5, 7));
}
