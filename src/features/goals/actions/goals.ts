"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";
import { parseCents } from "@/shared/utils/money";

const amount = z.string().transform((text) => parseCents(text) ?? 0);

const goalForm = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(1).max(60),
  module: z
    .union([
      z.enum(["finance", "fitness", "health"]),
      z.literal("").transform(() => null),
    ])
    .default(null),
  target: amount,
  day: z.iso.date(),
});

/** Adds a goal, or changes the one with this id. */
export async function saveGoal(
  form: FormData,
): Promise<"amount" | "day" | "name" | "unavailable" | null> {
  const values = goalForm.safeParse(Object.fromEntries(form));
  if (!values.success) {
    const fields = values.error.issues.map(({ path }) => path[0]);
    if (fields.includes("name")) return "name";
    return fields.includes("day") ? "day" : "unavailable";
  }

  const { id, name, module, target, day } = values.data;
  if (target <= 0) return "amount";

  const goal = { name, module, target_cents: target, target_on: day };
  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("goals").update(goal).eq("id", id)
    : await supabase.from("goals").insert(goal);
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

/** Sets money aside for a goal, or takes it back. */
export async function saveMove(
  form: FormData,
): Promise<"amount" | "day" | "tooMuch" | "unavailable" | null> {
  const values = moveForm.safeParse(Object.fromEntries(form));
  if (!values.success) {
    const isDay = values.error.issues.some(({ path }) => path[0] === "day");
    return isDay ? "day" : "unavailable";
  }

  const { goal, way, amount: cents, day } = values.data;
  if (cents <= 0) return "amount";

  const supabase = await createClient();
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
