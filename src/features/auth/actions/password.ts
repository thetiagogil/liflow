"use server";

import { createClient as createPlainClient } from "@supabase/supabase-js";
import { headers } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { z } from "zod";
import { readSupabaseEnv } from "@/platform/supabase/env";
import { createClient } from "@/platform/supabase/server";
import {
  explain,
  shortestPassword,
  type AuthProblem,
} from "../domain/problems";

/**
 * Sends the link to choose a new password. The answer is the same when there
 * is no such account, so nobody learns who has one.
 */
export async function sendPasswordLink(
  _previous: AuthProblem | "sent" | null,
  form: FormData,
): Promise<AuthProblem | "sent"> {
  const email = z.email().safeParse(String(form.get("email")).trim());
  if (!email.success) return "wrongEmail";

  // The usual client ties the link to this browser. On a phone, the email
  // opens in another browser than the installed app, so the link would fail.
  const { url, key } = readSupabaseEnv();
  const supabase = createPlainClient(url, key, {
    auth: { flowType: "implicit", persistSession: false },
  });

  const origin = (await headers()).get("origin");
  const { error } = await supabase.auth.resetPasswordForEmail(email.data, {
    redirectTo: `${origin}/new-password`,
  });

  return error ? explain(error) : "sent";
}

const newPasswordForm = z.object({
  password: z.string().min(shortestPassword),
  accessToken: z.string(),
  refreshToken: z.string(),
});

/** Opens the session that came in the link, and changes the password. */
export async function changePassword(
  _previous: AuthProblem | null,
  form: FormData,
): Promise<AuthProblem | null> {
  const values = newPasswordForm.safeParse(Object.fromEntries(form));
  if (!values.success) return "shortPassword";

  const { password, accessToken, refreshToken } = values.data;
  const supabase = await createClient();

  const session = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });
  if (session.error) return "oldLink";

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    // The person hasn't chosen a password yet, so they aren't in yet either.
    await supabase.auth.signOut({ scope: "local" });
    return explain(error);
  }

  // Replaces the address, which still holds the link.
  redirect("/", RedirectType.replace);
}
