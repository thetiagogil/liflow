import { cache } from "react";
import { createClient } from "@/platform/supabase/server";
import { today } from "@/shared/utils/date";
import {
  careTextVersion,
  findHiddenPages,
  type Agreement,
  type Track,
} from "../domain/agreement";
import { readAskDays, type AskDays } from "../domain/ask-days";

/** What the person agreed to, or null before that. Read once per request. */
export const readAgreement = cache(
  async (): Promise<(Agreement & { askDays: AskDays }) | null> => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("health_agreements")
      .select("agreed_at, text_version, tracks, ask_on")
      .maybeSingle();
    if (error) throw error;

    return (
      data && {
        agreedOn: today(new Date(data.agreed_at)),
        textVersion: data.text_version,
        tracks: data.tracks as Track[],
        askDays: readAskDays(data.ask_on),
      }
    );
  },
);

export async function readTracks(): Promise<Track[]> {
  return (await readAgreement())?.tracks ?? [];
}

export async function readHiddenPages() {
  return findHiddenPages(await readTracks());
}

/** Whether the text the person agreed to has appointments and vaccines. */
export async function coversCare() {
  return ((await readAgreement())?.textVersion ?? 0) >= careTextVersion;
}
