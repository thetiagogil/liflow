"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";
import { parseCents } from "@/shared/utils/money";
import { entryKinds } from "../domain/entry";

const entryForm = z.object({
  id: z.uuid().optional(),
  kind: z.enum(entryKinds),
  amount: z.string().transform((text) => parseCents(text) ?? 0),
  account: z.uuid(),
  toAccount: z.uuid().nullable().default(null),
  category: z
    .union([z.uuid(), z.literal("").transform(() => null)])
    .default(null),
  day: z.iso.date(),
  note: z.string().trim().max(200),
});

type EntryProblem = "amount" | "day" | "sameAccount" | "unavailable";

/** Adds an entry, or changes the one with this id. */
export async function saveEntry(form: FormData): Promise<EntryProblem | null> {
  const values = entryForm.safeParse(Object.fromEntries(form));
  if (!values.success) {
    const isDay = values.error.issues.some(({ path }) => path[0] === "day");
    return isDay ? "day" : "unavailable";
  }

  const { id, amount, account, toAccount, category, day, ...rest } =
    values.data;
  if (amount === 0) return "amount";
  if (account === toAccount) return "sameAccount";

  const row = {
    ...rest,
    cents: amount,
    account_id: account,
    to_account_id: toAccount,
    category_id: category,
    happened_on: day,
  };
  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("entries").update(row).eq("id", id)
    : await supabase.from("entries").insert(row);
  if (error) return "unavailable";

  revalidatePath("/", "layout");
  return null;
}

/** Deletes an entry and goes back to the list. */
export async function deleteEntry(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("entries")
    .delete()
    .eq("id", z.uuid().parse(id));
  if (error) throw error;

  revalidatePath("/", "layout");
  redirect("/finance/entries");
}

/** Keeps that nothing was spent on this day, so the app stops asking. */
export async function addQuietDay(day: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("quiet_days")
    .insert({ day: z.iso.date().parse(day) });
  // It was already there, from another device.
  if (error && error.code !== "23505") throw error;

  revalidatePath("/", "layout");
}
