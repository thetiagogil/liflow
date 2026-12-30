"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";
import { explain, type AuthProblem } from "../domain/problems";

const loginForm = z.object({
  email: z.string().trim(),
  password: z.string(),
});

export async function logIn(
  _previous: AuthProblem | null,
  form: FormData,
): Promise<AuthProblem | null> {
  const values = loginForm.safeParse(Object.fromEntries(form));
  if (!values.success) return "wrongLogin";

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(values.data);
  if (error) return explain(error);

  redirect("/");
}

/** Ends the session on this device. The others stay open. */
export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });

  redirect("/login");
}
