import { cache } from "react";
import { createClient } from "@/platform/supabase/server";
import { today } from "@/shared/utils/date";
import type { Account, AccountKind } from "../domain/account";

/** Every account of the person, the oldest first. Read once for each page. */
export const readAccounts = cache(async (): Promise<Account[]> => {
  const supabase = await createClient();
  const [accounts, balances] = await Promise.all([
    supabase
      .from("accounts")
      .select(
        "id, name, kind, starting_cents, is_archived, created_at, balance_checks(checked_on)",
      )
      .order("created_at")
      .order("checked_on", {
        referencedTable: "balance_checks",
        ascending: false,
      })
      .limit(1, { referencedTable: "balance_checks" }),
    supabase.from("account_balances").select("account_id, cents"),
  ]);
  if (accounts.error) throw accounts.error;
  if (balances.error) throw balances.error;

  const cents = new Map(
    balances.data.map((row) => [row.account_id, row.cents]),
  );

  return accounts.data.map((row) => ({
    id: row.id,
    name: row.name,
    kind: row.kind as AccountKind,
    startingCents: row.starting_cents,
    balanceCents: cents.get(row.id) ?? row.starting_cents,
    isArchived: row.is_archived,
    addedOn: today(new Date(row.created_at)),
    checkedOn: row.balance_checks[0]?.checked_on ?? null,
  }));
});
