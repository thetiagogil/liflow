"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";

const personName = z.string().trim().min(1).max(40);

const personForm = z.object({
  id: z.uuid().optional(),
  name: personName,
  isHidden: z.literal("on").optional(),
});

type PersonProblem = "name" | "sameName" | "unavailable";

/** Adds a person and gives their id, to choose them at once. */
export async function addPerson(
  typed: string,
  undoId?: string,
): Promise<{ id: string } | PersonProblem> {
  const name = personName.safeParse(typed);
  if (!name.success) return "name";

  const supabase = await createClient(undoId);
  const { data, error } = await supabase
    .from("people")
    .insert({ name: name.data })
    .select("id")
    .single();
  if (error) return error.code === "23505" ? "sameName" : "unavailable";

  revalidatePath("/", "layout");
  return data;
}

/** Adds a person, or changes the one with this id. */
export async function savePerson(
  form: FormData,
  undoId: string,
): Promise<PersonProblem | null> {
  const values = personForm.safeParse(Object.fromEntries(form));
  if (!values.success) return "name";

  const { id, name, isHidden } = values.data;
  if (!id) {
    const result = await addPerson(name, undoId);
    return typeof result === "string" ? result : null;
  }

  const supabase = await createClient(undoId);
  const { error } = await supabase
    .from("people")
    .update({ name, is_hidden: isHidden === "on" })
    .eq("id", id);
  if (error) return error.code === "23505" ? "sameName" : "unavailable";

  revalidatePath("/", "layout");
  return null;
}
