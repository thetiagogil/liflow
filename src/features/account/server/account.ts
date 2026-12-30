import { createClient } from "@/platform/supabase/server";

export async function readEmail(): Promise<string> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  return data?.claims.email ?? "";
}

/** Everything the person has, one list of rows for each table. */
export async function readEverything() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("export_account");
  if (error) throw error;

  return data;
}
