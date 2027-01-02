"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";
import { parseCents } from "@/shared/utils/money";
import { entryKinds } from "../domain/entry";

const split = z.object({
  by: z.enum(["parts", "exact"]),
  own: z.number().int().min(0),
  shares: z
    .array(z.object({ person: z.uuid(), value: z.number().int().min(0) }))
    .min(1),
});

const entryForm = z.object({
  id: z.uuid().optional(),
  kind: z.enum(entryKinds),
  amount: z.string().transform((text) => parseCents(text) ?? 0),
  account: z.uuid().optional(),
  toAccount: z.uuid().optional(),
  category: z
    .union([z.uuid(), z.literal("").transform(() => undefined)])
    .optional(),
  person: z.uuid().optional(),
  trip: z
    .union([z.uuid(), z.literal("").transform(() => undefined)])
    .optional(),
  split: z
    .string()
    .transform((text, context) => {
      try {
        return split.parse(JSON.parse(text));
      } catch {
        context.addIssue("The split is not right.");
        return z.NEVER;
      }
    })
    .optional(),
  listItem: z.uuid().optional(),
  day: z.iso.date(),
  note: z.string().trim().max(200),
});

type EntryProblem =
  | "alreadyBought"
  | "amount"
  | "day"
  | "inList"
  | "sameAccount"
  | "split"
  | "unavailable";

/** Adds an entry, with its split and what it buys, or changes this one. */
export async function saveEntry(
  form: FormData,
  undoId: string,
): Promise<EntryProblem | null> {
  const values = entryForm.safeParse(Object.fromEntries(form));
  if (!values.success) {
    const fields = values.error.issues.map(({ path }) => path[0]);
    if (fields.includes("day")) return "day";
    return fields.includes("split") ? "split" : "unavailable";
  }

  const { id, kind, amount, account, toAccount, category, day } = values.data;
  if (amount <= 0) return "amount";
  if (account && account === toAccount) return "sameAccount";

  const supabase = await createClient(undoId);
  const entry = {
    in_kind: kind,
    in_cents: amount,
    in_day: day,
    in_note: values.data.note,
    in_account: account,
    in_to_account: toAccount,
    in_category: category,
    in_person: values.data.person,
    in_trip: values.data.trip,
    split_by: values.data.split?.by,
    own_parts: values.data.split?.own,
    shares: values.data.split?.shares,
  };
  const { error } = values.data.listItem
    ? await supabase.rpc("buy_list_item", {
        in_item: values.data.listItem,
        in_entry: entry,
      })
    : await supabase.rpc("save_entry", { in_id: id, ...entry });
  if (error?.code === "PT409") return "alreadyBought";
  // What something in a list cost can't stop being an expense.
  if (error?.code === "23503") return "inList";
  if (error) return "unavailable";

  revalidatePath("/", "layout");
  return null;
}

/** Deletes an entry and goes back to the list. */
export async function deleteEntry(id: string, undoId: string) {
  const supabase = await createClient(undoId);
  const { error } = await supabase
    .from("entries")
    .delete()
    .eq("id", z.uuid().parse(id));
  if (error) throw error;

  revalidatePath("/", "layout");
  redirect("/finance/entries");
}

/** Keeps that nothing was spent on this day, so the app stops asking. */
export async function addQuietDay(day: string): Promise<boolean> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("quiet_days")
    .insert({ day: z.iso.date().parse(day) });
  // It was already there, from another device.
  if (error && error.code !== "23505") return false;

  revalidatePath("/", "layout");
  return true;
}

/** Takes that back, so the app asks again. */
export async function deleteQuietDay(day: string): Promise<boolean> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("quiet_days")
    .delete()
    .eq("day", z.iso.date().parse(day));
  if (!error) revalidatePath("/", "layout");

  return !error;
}
