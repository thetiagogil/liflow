"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";
import { textVersion, trackNames } from "../domain/agreement";
import { askDayNames } from "../domain/ask-days";

const tracksForm = z.array(z.enum(trackNames)).min(1);
const askOnForm = z.array(z.enum(askDayNames)).max(askDayNames.length);

type AgreementProblem = "agree" | "tracks" | "unavailable";

/** Keeps the yes of the person, and what they want to log. */
export async function agree(form: FormData): Promise<AgreementProblem | null> {
  if (form.get("agree") !== "on") return "agree";
  const tracks = tracksForm.safeParse(form.getAll("tracks"));
  if (!tracks.success) return "tracks";
  const askOn = askOnForm.safeParse(form.getAll("askOn"));
  if (!askOn.success) return "unavailable";

  const supabase = await createClient();
  const { error } = await supabase.from("health_agreements").insert({
    text_version: textVersion,
    tracks: tracks.data,
    ask_on: askOn.data,
  });
  if (error) return "unavailable";

  revalidatePath("/", "layout");
  return null;
}

/** Keeps the yes to a newer text. What the person logs stays the same. */
export async function renew(form: FormData): Promise<AgreementProblem | null> {
  if (form.get("agree") !== "on") return "agree";

  const supabase = await createClient();
  const { error } = await supabase.rpc("renew_health_agreement", {
    in_version: textVersion,
  });
  if (error) return "unavailable";

  revalidatePath("/", "layout");
  return null;
}

/** Changes what the person logs, and on which days. What they logged before stays. */
export async function saveTracks(
  form: FormData,
): Promise<AgreementProblem | null> {
  const tracks = tracksForm.safeParse(form.getAll("tracks"));
  if (!tracks.success) return "tracks";
  const askOn = askOnForm.safeParse(form.getAll("askOn"));
  if (!askOn.success) return "unavailable";

  const supabase = await createClient();
  const { data: session } = await supabase.auth.getClaims();
  if (!session) return "unavailable";
  const { error } = await supabase
    .from("health_agreements")
    .update({ tracks: tracks.data, ask_on: askOn.data })
    .eq("owner_id", session.claims.sub);
  if (error) return "unavailable";

  revalidatePath("/", "layout");
  return null;
}

/** Takes back the yes. The database deletes all the health data with it. */
export async function takeBack() {
  const supabase = await createClient();
  const { data: session } = await supabase.auth.getClaims();
  if (!session) throw new Error("There is no session.");
  const { error } = await supabase
    .from("health_agreements")
    .delete()
    .eq("owner_id", session.claims.sub);
  if (error) throw error;

  revalidatePath("/", "layout");
}
