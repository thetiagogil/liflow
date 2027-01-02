"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";
import { categoryKinds } from "../domain/category";

const categoryForm = z.object({
  id: z.uuid().optional(),
  kind: z.enum(categoryKinds),
  name: z.string().trim().min(1).max(40),
  isHidden: z.literal("on").optional(),
});

/** Adds a category, or changes the one with this id. Its kind never changes. */
export async function saveCategory(
  form: FormData,
  undoId: string,
): Promise<"name" | "sameName" | "unavailable" | null> {
  const values = categoryForm.safeParse(Object.fromEntries(form));
  if (!values.success) return "name";

  const { id, kind, name, isHidden } = values.data;
  const supabase = await createClient(undoId);
  const { error } = id
    ? await supabase
        .from("categories")
        .update({ name, is_hidden: isHidden === "on" })
        .eq("id", id)
    : await supabase.from("categories").insert({ kind, name });
  if (error) return error.code === "23505" ? "sameName" : "unavailable";

  revalidatePath("/", "layout");
  return null;
}
