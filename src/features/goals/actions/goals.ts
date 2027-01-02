"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";
import { today } from "@/shared/utils/date";
import { parseCents } from "@/shared/utils/money";
import { areaValue } from "../domain/area";
import { goalKinds } from "../domain/goal";

/** What a goal that is only done or not has when it is done. */
const whole = 100;

const amount = z.string().transform((text) => parseCents(text) ?? 0);

const goalForm = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(1).max(60),
  module: areaValue,
  kind: z.enum(goalKinds),
  // Only a number sends it.
  unit: z.string().trim().min(1).max(20).default(""),
  target: amount.default(whole),
  day: z.iso.date(),
});

/** Adds a goal, or changes the one with this id. */
export async function saveGoal(
  form: FormData,
  undoId: string,
): Promise<"amount" | "day" | "name" | "unit" | "unavailable" | null> {
  const values = goalForm.safeParse(Object.fromEntries(form));
  if (!values.success) {
    const fields = values.error.issues.map(({ path }) => path[0]);
    if (fields.includes("name")) return "name";
    if (fields.includes("unit")) return "unit";
    return fields.includes("day") ? "day" : "unavailable";
  }

  const { id, name, module, kind, unit, target, day } = values.data;
  if (target <= 0) return "amount";
  if (kind === "number" && !unit) return "unit";

  const goal = { name, module, unit, target_cents: target, target_on: day };
  const supabase = await createClient(undoId);
  const { error } = id
    ? await supabase.from("goals").update(goal).eq("id", id)
    : await supabase.from("goals").insert({ ...goal, kind });
  if (error) return "unavailable";

  revalidatePath("/", "layout");
  return null;
}

/** Deletes a goal with its history and goes back to all of them. */
export async function deleteGoal(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("goals")
    .delete()
    .eq("id", z.uuid().parse(id));
  if (error) throw error;

  revalidatePath("/", "layout");
  redirect("/goals");
}

const moveForm = z.object({
  goal: z.uuid(),
  way: z.enum(["aside", "back"]),
  amount,
  day: z.iso.date(),
});

/** Adds to a goal, such as money set aside, or takes it back. */
export async function saveMove(
  form: FormData,
  undoId: string,
): Promise<"amount" | "day" | "tooMuch" | "unavailable" | null> {
  const values = moveForm.safeParse(Object.fromEntries(form));
  if (!values.success) {
    const isDay = values.error.issues.some(({ path }) => path[0] === "day");
    return isDay ? "day" : "unavailable";
  }

  const { goal, way, amount: cents, day } = values.data;
  if (cents <= 0) return "amount";

  const supabase = await createClient(undoId);
  const { error } = await supabase.from("goal_moves").insert({
    goal_id: goal,
    cents: way === "back" ? -cents : cents,
    moved_on: day,
  });
  if (error) {
    return error.code === "23514" && way === "back" ? "tooMuch" : "unavailable";
  }

  revalidatePath("/", "layout");
  return null;
}

/** Says that a goal without an amount is done, or opens it again. */
export async function finishGoal(
  id: string,
  isDone: boolean,
): Promise<boolean> {
  const values = z.tuple([z.uuid(), z.boolean()]).safeParse([id, isDone]);
  if (!values.success) return false;

  const supabase = await createClient();
  const { error } = await supabase.from("goal_moves").insert({
    goal_id: values.data[0],
    cents: values.data[1] ? whole : -whole,
    moved_on: today(),
  });
  if (!error) revalidatePath("/", "layout");

  return !error;
}
