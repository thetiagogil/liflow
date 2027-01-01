import { getTranslations } from "next-intl/server";
import { createClient } from "@/platform/supabase/server";
import type { DatedItem, ModuleColour } from "@/shared/module";
import { showAmount } from "../domain/amount";
import type { Goal, GoalMove } from "../domain/goal";

/** Every goal, the one with the nearest date first. */
export async function readGoals(): Promise<Goal[]> {
  const supabase = await createClient();
  const [goals, totals] = await Promise.all([
    supabase
      .from("goals")
      .select("id, name, module, kind, unit, target_cents, target_on")
      .order("target_on")
      .order("name"),
    supabase.from("goal_totals").select("goal_id, cents"),
  ]);
  if (goals.error) throw goals.error;
  if (totals.error) throw totals.error;

  const saved = new Map(totals.data.map((row) => [row.goal_id, row.cents]));

  return goals.data.map((row) => ({
    id: row.id,
    name: row.name,
    module: row.module as ModuleColour | null,
    kind: row.kind as Goal["kind"],
    unit: row.unit,
    target: row.target_cents,
    targetDay: row.target_on,
    reached: saved.get(row.id) ?? 0,
  }));
}

/** The last moves of a goal, the newest first. */
export async function readGoalMoves(goalId: string): Promise<GoalMove[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("goal_moves")
    .select("id, cents, moved_on")
    .eq("goal_id", goalId)
    .order("moved_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;

  return data.map((row) => ({
    id: row.id,
    amount: row.cents,
    day: row.moved_on,
  }));
}

/** The goals whose date is between two days, for the calendar. */
export async function readGoalDates(
  firstDay: string,
  lastDay: string,
): Promise<DatedItem[]> {
  const [t, goals] = await Promise.all([getTranslations("goals"), readGoals()]);

  return goals
    .filter(({ targetDay }) => targetDay >= firstDay && targetDay <= lastDay)
    .map((goal) => ({
      title: goal.name,
      detail: t("target"),
      value: goal.kind === "done" ? undefined : showAmount(goal, goal.target),
      day: goal.targetDay,
      href: `/goals/${goal.id}`,
    }));
}
