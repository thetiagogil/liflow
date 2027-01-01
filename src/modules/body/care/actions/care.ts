"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";
import { today } from "@/shared/utils/date";
import { careKinds, type CareKind } from "../domain/care";

const orNothing = z.literal("").transform(() => null);

const base = {
  id: z.uuid().optional(),
  name: z.string().trim().min(1).max(60),
  note: z.string().trim().max(500),
};

const careForm = z.discriminatedUnion("kind", [
  z.object({
    ...base,
    kind: z.literal("appointments"),
    day: z.iso.date(),
    time: z.union([orNothing, z.iso.time()]),
    place: z.string().trim().max(100),
  }),
  z
    .object({
      ...base,
      kind: z.literal("vaccines"),
      day: z.iso.date(),
      next: z.union([orNothing, z.iso.date()]),
    })
    .refine(({ day }) => day <= today(), { path: ["future"] })
    .refine(({ day, next }) => !next || next > day, { path: ["next"] }),
]);

const problems = ["name", "day", "future", "time", "next"] as const;

type CareProblem = (typeof problems)[number] | "unavailable";

/** Adds an appointment or a vaccine, or changes the one with this id. */
export async function saveCare(
  form: FormData,
  undoId: string,
): Promise<CareProblem | null> {
  const values = careForm.safeParse(Object.fromEntries(form));
  if (!values.success) {
    const fields = values.error.issues.map(({ path }) => path[0]);
    return problems.find((name) => fields.includes(name)) ?? "unavailable";
  }

  const { error } = await writeCare(values.data, undoId);
  if (error) return "unavailable";

  revalidatePath("/", "layout");
  return null;
}

async function writeCare(care: z.infer<typeof careForm>, undoId: string) {
  const supabase = await createClient(undoId);
  const { id, day, name, note } = care;

  if (care.kind === "appointments") {
    const row = { day, name, note, starts_at: care.time, place: care.place };
    const table = supabase.from("appointments");
    return id ? table.update(row).eq("id", id) : table.insert(row);
  }
  const row = { day, name, note, next_on: care.next };
  const table = supabase.from("vaccines");
  return id ? table.update(row).eq("id", id) : table.insert(row);
}

export async function deleteCare(kind: CareKind, id: string, undoId: string) {
  const supabase = await createClient(undoId);
  const { error } = await supabase
    .from(z.enum(careKinds).parse(kind))
    .delete()
    .eq("id", z.uuid().parse(id));
  if (error) throw error;

  revalidatePath("/", "layout");
}
