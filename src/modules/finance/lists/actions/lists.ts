"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";
import { parseCents } from "@/shared/utils/money";
import { listKinds } from "../domain/list";

/** An empty field of a form is nothing. */
const optional = <T extends z.ZodType>(type: T) =>
  z.union([z.literal("").transform(() => null), type]).default(null);

const amount = optional(
  z.string().transform((text, context) => {
    const cents = parseCents(text);
    if (cents !== null && cents >= 0) return cents;
    context.addIssue("This is not an amount.");
    return z.NEVER;
  }),
);

const listForm = z.object({
  id: z.uuid().optional(),
  kind: z.enum(listKinds),
  name: z.string().trim().max(60).default(""),
  year: optional(z.coerce.number().int()),
  day: optional(z.iso.date()),
  lastDay: optional(z.iso.date()),
  budget: amount,
});

type ListProblem = "amount" | "days" | "name" | "sameYear" | "unavailable";

/** Adds a list, or changes the one with this id. */
export async function saveList(
  form: FormData,
  undoId: string,
): Promise<ListProblem | null> {
  const values = listForm.safeParse(Object.fromEntries(form));
  if (!values.success) {
    const isBudget = values.error.issues.some(
      ({ path }) => path[0] === "budget",
    );
    return isBudget ? "amount" : "unavailable";
  }

  const { id, kind, name, year, day, lastDay, budget } = values.data;
  if (kind !== "gifts" && name === "") return "name";
  if (kind === "trip" && (!day || !lastDay || lastDay < day)) return "days";

  const list = {
    name,
    year,
    happens_on: day,
    ends_on: lastDay,
    // A budget of zero is no budget.
    budget_cents: budget || null,
  };
  const supabase = await createClient(undoId);
  const { error } = id
    ? await supabase.from("lists").update(list).eq("id", id)
    : await supabase.from("lists").insert({ kind, ...list });
  if (error) return error.code === "23505" ? "sameYear" : "unavailable";

  revalidatePath("/", "layout");
  return null;
}

/** Deletes a list and goes back to all of them. Its expenses stay. */
export async function deleteList(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("lists")
    .delete()
    .eq("id", z.uuid().parse(id));
  if (error) throw error;

  revalidatePath("/", "layout");
  redirect("/finance/lists");
}

const itemForm = z.object({
  id: z.uuid().optional(),
  list: z.uuid(),
  name: z.string().trim().min(1).max(100),
  person: optional(z.uuid()),
  planned: amount,
  real: amount,
});

type ItemProblem = "itemName" | "amount" | "unavailable";

/** Adds something to a list, or changes the one with this id. */
export async function saveItem(
  form: FormData,
  undoId: string,
): Promise<ItemProblem | null> {
  const values = itemForm.safeParse(Object.fromEntries(form));
  if (!values.success) {
    const fields = values.error.issues.map(({ path }) => path[0]);
    if (fields.includes("name")) return "itemName";
    return fields.includes("planned") || fields.includes("real")
      ? "amount"
      : "unavailable";
  }

  const { id, list, name, person, planned, real } = values.data;
  const item = { name, person_id: person, planned_cents: planned };
  const supabase = await createClient(undoId);
  const { error } = id
    ? await supabase
        .from("list_items")
        // The cost is in the form only when it is written by hand.
        .update(form.has("real") ? { ...item, real_cents: real } : item)
        .eq("id", id)
    : await supabase.from("list_items").insert({ list_id: list, ...item });
  if (error) return "unavailable";

  revalidatePath("/", "layout");
  return null;
}

export async function deleteItem(id: string, undoId: string) {
  const supabase = await createClient(undoId);
  const { error } = await supabase
    .from("list_items")
    .delete()
    .eq("id", z.uuid().parse(id));
  if (error) throw error;

  revalidatePath("/", "layout");
}

/** What something in a list cost: an amount, or the expense that has it. */
type ItemCost = { realCents: number | null; entryId: string | null };

const itemCost = z.object({
  realCents: z.int().min(0).nullable(),
  entryId: z.uuid().nullable(),
});

/**
 * Ticks something, or takes the tick away with what it cost. To undo that, the
 * cost comes back with the tick.
 */
export async function tickItem(
  id: string,
  isDone: boolean,
  cost: ItemCost = { realCents: null, entryId: null },
): Promise<boolean> {
  const { realCents, entryId } = itemCost.parse(cost);
  const supabase = await createClient();
  const { error } = await supabase
    .from("list_items")
    .update({
      is_done: isDone,
      // An expense already has the amount.
      real_cents: isDone && !entryId ? realCents : null,
      entry_id: isDone ? entryId : null,
    })
    .eq("id", z.uuid().parse(id))
    .eq("is_done", !isDone);
  if (!error) revalidatePath("/", "layout");

  return !error;
}

const boughtForm = z.object({
  id: z.uuid(),
  real: amount,
  entry: optional(z.uuid()),
});

/**
 * Marks a gift as bought, with an expense that is already there or an amount
 * written by hand. A new expense goes through `saveEntry`.
 */
export async function buyItem(
  form: FormData,
  undoId: string,
): Promise<"amount" | "alreadyBought" | "unavailable" | null> {
  const values = boughtForm.safeParse(Object.fromEntries(form));
  if (!values.success) return "amount";

  const { id, real, entry } = values.data;
  const supabase = await createClient(undoId);
  const { data, error } = await supabase
    .from("list_items")
    .update({ is_done: true, real_cents: entry ? null : real, entry_id: entry })
    .eq("id", id)
    .is("entry_id", null)
    .select("id");
  if (error && error.code !== "23505") return "unavailable";
  if (error || data.length === 0) return "alreadyBought";

  revalidatePath("/", "layout");
  return null;
}
