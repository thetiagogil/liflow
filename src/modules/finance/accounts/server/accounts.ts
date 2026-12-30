import { createClient } from "@/platform/supabase/server";
import type { Account, AccountKind } from "../domain/account";

/** Every account of the person, the oldest first. */
export async function readAccounts(): Promise<Account[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("accounts")
    .select("id, name, kind, starting_cents, is_archived")
    .order("created_at");
  if (error) throw error;

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    kind: row.kind as AccountKind,
    startingCents: row.starting_cents,
    balanceCents: row.starting_cents,
    isArchived: row.is_archived,
  }));
}
