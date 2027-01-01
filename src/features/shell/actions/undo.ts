"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";

/** Takes back the last thing that was saved or deleted, if nothing changed it. */
export async function undoChange(undoId: string): Promise<boolean> {
  const id = z.uuid().safeParse(undoId);
  if (!id.success) return false;

  const supabase = await createClient();
  const { error } = await supabase.rpc("undo_change", { in_request: id.data });
  if (!error) revalidatePath("/", "layout");

  return !error;
}
