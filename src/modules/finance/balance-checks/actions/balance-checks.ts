"use server";

import { getTranslations } from "next-intl/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";
import { today } from "@/shared/utils/date";
import { parseCents } from "@/shared/utils/money";

const checkForm = z.object({
  account: z.uuid(),
  real: z.string().transform(parseCents),
  /** The difference on screen, so that nothing else is saved. */
  difference: z.coerce.number().int(),
});

/** Keeps that the account is right, with what is missing as one entry. */
export async function saveCheck(
  form: FormData,
  undoId: string,
): Promise<"amount" | "changed" | "unavailable" | null> {
  const values = checkForm.safeParse(Object.fromEntries(form));
  if (!values.success) return "unavailable";

  const { account, real, difference } = values.data;
  if (real === null) return "amount";

  const t = await getTranslations("finance.balanceCheck");
  const supabase = await createClient(undoId);
  const { error } = await supabase.rpc("check_balance", {
    in_account: account,
    on_day: today(),
    real_cents: real,
    shown_cents: difference,
    entry_note: t("untracked"),
  });
  if (error) return error.code === "PT409" ? "changed" : "unavailable";

  revalidatePath("/", "layout");
  return null;
}
