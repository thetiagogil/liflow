import { createClient } from "@/platform/supabase/server";
import { today } from "@/shared/utils/date";
import type { Ability, Connection } from "../domain/abilities";

/** The key of the person, without the key itself, or null without one. */
export async function readConnection(): Promise<Connection | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("assistant_keys")
    .select("agreed_at, may")
    .maybeSingle();
  if (error) throw error;

  return (
    data && {
      agreedOn: today(new Date(data.agreed_at)),
      may: data.may as Ability[],
    }
  );
}
