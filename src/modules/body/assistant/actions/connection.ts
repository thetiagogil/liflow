"use server";

import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";
import { abilityNames, textVersion } from "../domain/abilities";

const mayForm = z.array(z.enum(abilityNames)).max(abilityNames.length);

type ConnectionProblem = "agree" | "unavailable";

/** Keeps the yes of the person and makes their key. It is given only here. */
export async function connect(
  form: FormData,
): Promise<{ key: string } | { problem: ConnectionProblem }> {
  if (form.get("agree") !== "on") return { problem: "agree" };
  const may = mayForm.safeParse(form.getAll("may"));
  if (!may.success) return { problem: "unavailable" };

  const key = `liflow_${randomBytes(32).toString("base64url")}`;
  const supabase = await createClient();
  const { error } = await supabase.from("assistant_keys").insert({
    key_hash: createHash("sha256").update(key).digest("hex"),
    text_version: textVersion,
    may: may.data,
  });
  if (error) return { problem: "unavailable" };

  revalidatePath("/account");
  return { key };
}

/** Changes what the assistant may do. The key stays the same. */
export async function saveAbilities(
  form: FormData,
): Promise<ConnectionProblem | null> {
  const may = mayForm.safeParse(form.getAll("may"));
  if (!may.success) return "unavailable";

  const supabase = await createClient();
  const { data: session } = await supabase.auth.getClaims();
  if (!session) return "unavailable";
  const { error } = await supabase
    .from("assistant_keys")
    .update({ may: may.data })
    .eq("owner_id", session.claims.sub);
  if (error) return "unavailable";

  revalidatePath("/account");
  return null;
}

/** Deletes the key, which stops working at once. The logs stay. */
export async function disconnect() {
  const supabase = await createClient();
  const { data: session } = await supabase.auth.getClaims();
  if (!session) throw new Error("There is no session.");
  const { error } = await supabase
    .from("assistant_keys")
    .delete()
    .eq("owner_id", session.claims.sub);
  if (error) throw error;

  revalidatePath("/account");
}
