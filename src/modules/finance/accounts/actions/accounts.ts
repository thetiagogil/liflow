"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";
import { parseCents } from "@/shared/utils/money";
import { accountKinds } from "../domain/account";

type AccountProblem = "name" | "amount" | "unavailable";

const accountForm = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(1).max(60),
  kind: z.enum(accountKinds),
  starting: z.string(),
});

/** Adds an account, or changes the one with this id. Its kind never changes. */
export async function saveAccount(
  form: FormData,
  undoId: string,
): Promise<AccountProblem | null> {
  const values = accountForm.safeParse(Object.fromEntries(form));
  if (!values.success) return "name";

  const { id, name, kind, starting } = values.data;
  const cents = starting.trim() === "" ? 0 : parseCents(starting);
  if (cents === null) return "amount";

  const supabase = await createClient(undoId);
  const { error } = id
    ? await supabase
        .from("accounts")
        .update({ name, starting_cents: cents })
        .eq("id", id)
    : await supabase
        .from("accounts")
        .insert({ name, kind, starting_cents: cents });
  if (error) return "unavailable";

  revalidatePath("/", "layout");
  return null;
}

export async function archiveAccount(id: string, isArchived: boolean) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("accounts")
    .update({ is_archived: isArchived })
    .eq("id", z.uuid().parse(id));
  if (error) throw error;

  revalidatePath("/", "layout");
}
