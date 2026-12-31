"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";

/** Turns a module on or off. The database keeps at least one on. */
export async function turnModule(
  colour: string,
  isOn: boolean,
): Promise<boolean> {
  const values = z
    .tuple([z.enum(["finance", "fitness", "health"]), z.boolean()])
    .safeParse([colour, isOn]);
  if (!values.success) return false;

  const supabase = await createClient();
  const { error } = await supabase.rpc("turn_module", {
    in_module: values.data[0],
    in_on: values.data[1],
  });
  if (!error) revalidatePath("/", "layout");

  return !error;
}
