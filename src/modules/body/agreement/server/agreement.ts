import { cache } from "react";
import { createClient } from "@/platform/supabase/server";
import { today } from "@/shared/utils/date";
import {
  findHiddenPages,
  type Agreement,
  type Track,
} from "../domain/agreement";

/** What the person agreed to, or null before that. Read once per request. */
export const readAgreement = cache(async (): Promise<Agreement | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("health_agreements")
    .select("agreed_at, tracks")
    .maybeSingle();
  if (error) throw error;

  return (
    data && {
      agreedOn: today(new Date(data.agreed_at)),
      tracks: data.tracks as Track[],
    }
  );
});

export async function readTracks(): Promise<Track[]> {
  return (await readAgreement())?.tracks ?? [];
}

export async function readHiddenPages() {
  return findHiddenPages(await readTracks());
}
