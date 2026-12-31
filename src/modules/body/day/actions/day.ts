"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";
import { today } from "@/shared/utils/date";
import { parseGrams } from "../../weight/domain/weight";
import { mealNames, type MealName } from "../domain/day";
import type { Night } from "../domain/night";

/*
 * Each one saves a part of a day, and gives whether it worked. Left empty, that
 * part is deleted.
 */

const pastDay = z.iso.date().refine((day) => day <= today());

export async function saveWeight(day: string, text: string): Promise<boolean> {
  const grams = parseGrams(text);
  if (!pastDay.safeParse(day).success || (text.trim() && !grams)) return false;

  const supabase = await createClient();
  const { error } = grams
    ? await supabase
        .from("weights")
        .upsert({ day, grams }, { onConflict: "owner_id,day" })
    : await supabase.from("weights").delete().eq("day", day);

  return finish(error);
}

const hour = z.union([z.iso.time(), z.literal("").transform(() => null)]);

const nightForm = z.object({
  bedAt: hour,
  wokeAt: hour,
  rested: z.enum(["", "1", "2", "3", "4", "5"]),
});

export async function saveNight(day: string, night: Night): Promise<boolean> {
  const values = nightForm.safeParse(night);
  if (!pastDay.safeParse(day).success || !values.success) return false;

  const { bedAt, wokeAt, rested } = values.data;
  const supabase = await createClient();
  const { error } =
    bedAt || wokeAt || rested
      ? await supabase.from("nights").upsert(
          {
            day,
            bed_at: bedAt,
            woke_at: wokeAt,
            rested: rested ? Number(rested) : null,
          },
          { onConflict: "owner_id,day" },
        )
      : await supabase.from("nights").delete().eq("day", day);

  return finish(error);
}

export async function saveMeal(
  day: string,
  name: MealName,
  text: string,
): Promise<boolean> {
  const meal = z.enum(mealNames).safeParse(name);
  const eaten = z.string().trim().max(200).safeParse(text);
  if (!pastDay.safeParse(day).success || !meal.success || !eaten.success) {
    return false;
  }

  const supabase = await createClient();
  const { error } = eaten.data
    ? await supabase
        .from("meals")
        .upsert(
          { day, meal: meal.data, eaten: eaten.data },
          { onConflict: "owner_id,day,meal" },
        )
    : await supabase
        .from("meals")
        .delete()
        .eq("day", day)
        .eq("meal", meal.data);

  return finish(error);
}

function finish(error: unknown): boolean {
  if (!error) revalidatePath("/", "layout");

  return !error;
}
