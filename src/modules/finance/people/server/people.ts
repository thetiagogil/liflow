import { cache } from "react";
import { createClient } from "@/platform/supabase/server";
import type { Person } from "../domain/person";

/** Everyone the person shares with, by name, also the hidden ones. */
export const readPeople = cache(async (): Promise<Person[]> => {
  const supabase = await createClient();
  const [people, balances] = await Promise.all([
    supabase.from("people").select("id, name, is_hidden").order("name"),
    supabase.from("person_balances").select("person_id, cents"),
  ]);
  if (people.error) throw people.error;
  if (balances.error) throw balances.error;

  const cents = new Map(balances.data.map((row) => [row.person_id, row.cents]));

  return people.data.map((row) => ({
    id: row.id,
    name: row.name,
    isHidden: row.is_hidden,
    balanceCents: cents.get(row.id) ?? 0,
  }));
});
