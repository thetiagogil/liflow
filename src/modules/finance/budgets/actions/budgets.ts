"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";
import { parseCents } from "@/shared/utils/money";

const budgetForm = z.object({
  category: z.uuid(),
  amount: z.string().transform((text) => parseCents(text) ?? 0),
});

/** Sets the monthly limit of a category, the first one or another. */
export async function saveBudget(
  form: FormData,
  undoId: string,
): Promise<"amount" | "unavailable" | null> {
  const values = budgetForm.safeParse(Object.fromEntries(form));
  if (!values.success) return "unavailable";

  const { category, amount } = values.data;
  if (amount <= 0) return "amount";

  const supabase = await createClient(undoId);
  const { error } = await supabase
    .from("budgets")
    .upsert(
      { category_id: category, cents: amount },
      { onConflict: "owner_id,category_id" },
    );
  if (error) return "unavailable";

  revalidatePath("/", "layout");
  return null;
}

export async function deleteBudget(categoryId: string, undoId: string) {
  const supabase = await createClient(undoId);
  const { error } = await supabase
    .from("budgets")
    .delete()
    .eq("category_id", z.uuid().parse(categoryId));
  if (error) throw error;

  revalidatePath("/", "layout");
}
