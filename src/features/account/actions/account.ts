"use server";

import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { createClient } from "@/platform/supabase/server";

/** Deletes the login and everything the person has. Nothing comes back. */
export async function deleteAccount(
  form: FormData,
): Promise<"word" | "unavailable" | null> {
  const t = await getTranslations("account");
  const typed = String(form.get("word")).trim().toUpperCase();
  if (typed !== t("word")) return "word";

  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_account");
  if (error) return "unavailable";

  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
