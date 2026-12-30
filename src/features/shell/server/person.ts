import { createClient } from "@/platform/supabase/server";

/** The name of the person who is logged in, or their email without one. */
export async function readPersonName() {
  const supabase = await createClient();
  const { data: session } = await supabase.auth.getClaims();
  if (!session) return "";

  const { sub, email } = session.claims;
  const { data: profile } = await supabase
    .from("profiles")
    .select("name")
    .eq("id", sub)
    .maybeSingle();

  return profile?.name || email || "";
}
