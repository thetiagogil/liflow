"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";
import { weekdays, type Weekday } from "@/shared/utils/date";

const itemForm = z.object({
  id: z.uuid().nullable(),
  title: z.string().trim().min(1).max(60),
  // Only a workout sends them.
  minutes: z
    .string()
    .trim()
    .regex(/^\d{1,4}$/)
    .transform(Number)
    .pipe(z.number().min(1).max(1440))
    .nullable(),
  days: z.array(z.enum(weekdays)).min(1).max(weekdays.length),
});

const problems = ["title", "minutes", "days"] as const;

type PlanProblem = (typeof problems)[number] | "unavailable";

/** Adds something to the plan, or changes it from today on. */
export async function savePlanItem(
  form: FormData,
  undoId: string,
): Promise<PlanProblem | null> {
  const values = itemForm.safeParse({
    id: form.get("id"),
    title: form.get("title"),
    minutes: form.get("minutes"),
    days: form.getAll("days"),
  });
  if (!values.success) {
    const fields = values.error.issues.map(({ path }) => path[0]);
    return problems.find((name) => fields.includes(name)) ?? "unavailable";
  }

  const { id, title, minutes, days } = values.data;
  const supabase = await createClient(undoId);
  const { error } = await supabase.rpc("save_plan_item", {
    // The generated types don't know that these two can be empty.
    in_id: id as string,
    in_title: title,
    in_days: days,
    in_minutes: minutes as number,
  });
  if (error) return "unavailable";

  revalidatePath("/", "layout");
  return null;
}

/** Changes only the days of something, from today on. */
export async function savePlanDays(
  id: string,
  days: Weekday[],
): Promise<boolean> {
  const values = itemForm
    .pick({ id: true, days: true })
    .safeParse({ id, days });
  if (!values.success) return false;

  const supabase = await createClient();
  const table = () => supabase.from("plan_items").select("*");
  const { data: known } = await table().eq("id", id).maybeSingle();
  if (!known) return false;

  // The tap before this one may have put a new one in its place.
  const { data: item } = known.ends_on
    ? await table()
        .eq("created_at", known.created_at)
        .eq("title", known.title)
        .is("ends_on", null)
        .maybeSingle()
    : { data: known };
  if (!item) return false;

  const { error } = await supabase.rpc("save_plan_item", {
    in_id: item.id,
    in_title: item.title,
    in_days: values.data.days,
    in_minutes: item.minutes as number,
  });
  if (!error) revalidatePath("/", "layout");

  return !error;
}

/** Takes something out of the plan from today on. */
export async function endPlanItem(id: string, undoId: string) {
  const supabase = await createClient(undoId);
  const { error } = await supabase.rpc("end_plan_item", {
    in_id: z.uuid().parse(id),
  });
  if (error) throw error;

  revalidatePath("/", "layout");
}

/** Says that it was done on a day, or takes that back. */
export async function tickPlanItem(
  id: string,
  day: string,
  isDone: boolean,
): Promise<boolean> {
  const values = z
    .tuple([z.uuid(), z.iso.date(), z.boolean()])
    .safeParse([id, day, isDone]);
  if (!values.success) return false;

  const supabase = await createClient();
  const { error } = await supabase.rpc("tick_plan_item", {
    in_id: values.data[0],
    in_day: values.data[1],
    in_done: values.data[2],
  });
  if (!error) revalidatePath("/", "layout");

  return !error;
}
