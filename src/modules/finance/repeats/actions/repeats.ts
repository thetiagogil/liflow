"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";
import { parseCents } from "@/shared/utils/money";
import { repeatSteps, repeatTypes } from "../domain/repeat";

const amount = z.string().transform((text) => parseCents(text) ?? 0);

const repeatForm = z.object({
  id: z.uuid().optional(),
  type: z.enum(repeatTypes),
  name: z.string().trim().min(1).max(60),
  amount,
  account: z.uuid(),
  category: z.union([z.uuid(), z.literal("").transform(() => null)]),
  every: z.enum(repeatSteps),
  nextDay: z.iso.date(),
  /** The date it had. While it is the same, the dates are still counted from the first. */
  oldNextDay: z.iso.date().optional(),
  oldEvery: z.enum(repeatSteps).optional(),
});

type RepeatProblem = "amount" | "day" | "name" | "unavailable";

/** Adds something that repeats, or changes the one with this id. */
export async function saveRepeat(
  form: FormData,
  undoId: string,
): Promise<RepeatProblem | null> {
  const values = repeatForm.safeParse(Object.fromEntries(form));
  if (!values.success) {
    const fields = values.error.issues.map(({ path }) => path[0]);
    if (fields.includes("name")) return "name";
    return fields.includes("nextDay") ? "day" : "unavailable";
  }

  const { id, type, name, amount: cents, every, nextDay } = values.data;
  if (cents <= 0) return "amount";

  const repeat = {
    kind: type === "income" ? "income" : "expense",
    is_subscription: type === "subscription",
    name,
    cents,
    account_id: values.data.account,
    category_id: values.data.category,
    every,
    next_on: nextDay,
  };
  const isSameDay =
    nextDay === values.data.oldNextDay && every === values.data.oldEvery;
  const supabase = await createClient(undoId);
  const { error } = id
    ? await supabase
        .from("repeats")
        .update(isSameDay ? repeat : { ...repeat, starts_on: nextDay })
        .eq("id", id)
    : await supabase.from("repeats").insert({ ...repeat, starts_on: nextDay });
  if (error) return "unavailable";

  revalidatePath("/", "layout");
  return null;
}

export async function deleteRepeat(id: string, undoId: string) {
  const supabase = await createClient(undoId);
  const { error } = await supabase
    .from("repeats")
    .delete()
    .eq("id", z.uuid().parse(id));
  if (error) throw error;

  revalidatePath("/", "layout");
}

const confirmForm = z.object({
  id: z.uuid(),
  dueDay: z.iso.date(),
  amount,
  account: z.uuid(),
  day: z.iso.date(),
});

/** Saves the movement of a repeat and moves it to its next date. */
export async function confirmRepeat(
  form: FormData,
  undoId: string,
): Promise<"alreadyDone" | "amount" | "day" | "unavailable" | null> {
  const values = confirmForm.safeParse(Object.fromEntries(form));
  if (!values.success) {
    const isDay = values.error.issues.some(({ path }) => path[0] === "day");
    return isDay ? "day" : "unavailable";
  }

  const { id, dueDay, amount: cents, account, day } = values.data;
  if (cents <= 0) return "amount";

  const supabase = await createClient(undoId);
  const { error } = await supabase.rpc("confirm_repeat", {
    in_repeat: id,
    due_on: dueDay,
    in_cents: cents,
    in_day: day,
    in_account: account,
  });
  if (error?.code === "PT409") return "alreadyDone";
  if (error) return "unavailable";

  revalidatePath("/", "layout");
  return null;
}

/** Moves a repeat to its next date, because it didn't happen this time. */
export async function skipRepeat(id: string, dueDay: string) {
  return moveRepeat("skip_repeat", id, dueDay);
}

/** Moves it back to the date that was skipped. */
export async function unskipRepeat(id: string, dueDay: string) {
  return moveRepeat("unskip_repeat", id, dueDay);
}

async function moveRepeat(
  move: "skip_repeat" | "unskip_repeat",
  id: string,
  dueDay: string,
): Promise<boolean> {
  const supabase = await createClient();
  const { error } = await supabase.rpc(move, {
    in_repeat: z.uuid().parse(id),
    due_on: z.iso.date().parse(dueDay),
  });
  // Also when it already moved, from another device, to show where it is now.
  if (!error || error.code === "PT409") revalidatePath("/", "layout");

  return !error;
}
