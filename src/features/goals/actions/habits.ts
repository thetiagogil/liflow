"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";
import { areaValue } from "../domain/area";

const habitForm = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(1).max(60),
  module: areaValue,
  times: z.coerce.number().int().min(1).max(7),
});

/** Adds a habit, or changes the one with this id. */
export async function saveHabit(
  form: FormData,
  undoId: string,
): Promise<"name" | "unavailable" | null> {
  const values = habitForm.safeParse(Object.fromEntries(form));
  if (!values.success) {
    const isName = values.error.issues.some(({ path }) => path[0] === "name");
    return isName ? "name" : "unavailable";
  }

  const { id, ...habit } = values.data;
  const supabase = await createClient(undoId);
  const { error } = id
    ? await supabase.from("habits").update(habit).eq("id", id)
    : await supabase.from("habits").insert(habit);
  if (error) return "unavailable";

  revalidatePath("/", "layout");
  return null;
}

/** Deletes a habit with all its days. */
export async function deleteHabit(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("habits")
    .delete()
    .eq("id", z.uuid().parse(id));
  if (error) throw error;

  revalidatePath("/", "layout");
}

/** Says that it was done on a day, or takes that back. */
export async function tickHabit(
  id: string,
  day: string,
  isDone: boolean,
): Promise<boolean> {
  const values = z
    .tuple([z.uuid(), z.iso.date(), z.boolean()])
    .safeParse([id, day, isDone]);
  if (!values.success) return false;

  const row = { habit_id: values.data[0], day: values.data[1] };
  const ticks = (await createClient()).from("habit_ticks");
  const { error } = values.data[2]
    ? // Two fast taps are one day.
      await ticks.upsert(row, {
        onConflict: "habit_id,day",
        ignoreDuplicates: true,
      })
    : await ticks.delete().match(row);
  if (!error) revalidatePath("/", "layout");

  return !error;
}
