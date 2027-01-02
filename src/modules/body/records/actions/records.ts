"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/platform/supabase/server";
import { today } from "@/shared/utils/date";
import { recordKinds, type RecordKind } from "../domain/record";

const whole = z
  .string()
  .trim()
  .regex(/^\d{1,4}$/)
  .transform(Number);

const base = {
  id: z.uuid().optional(),
  day: z.iso.date().refine((day) => day <= today()),
  name: z.string().trim().min(1).max(60),
  note: z.string().trim().max(500),
};

const recordForm = z.discriminatedUnion("kind", [
  z.object({
    ...base,
    kind: z.literal("workouts"),
    minutes: whole.pipe(z.number().min(1).max(1440)),
  }),
  z.object({
    ...base,
    kind: z.literal("pains"),
    score: whole.pipe(z.number().max(10)),
  }),
  z.object({ ...base, kind: z.literal("medicines"), time: z.iso.time() }),
]);

const problems = ["name", "minutes", "score", "time", "day"] as const;

type RecordProblem = (typeof problems)[number] | "unavailable";

/** Adds a workout, a pain or a medicine, or changes the one with this id. */
export async function saveRecord(
  form: FormData,
  undoId: string,
): Promise<RecordProblem | null> {
  const values = recordForm.safeParse(Object.fromEntries(form));
  if (!values.success) {
    const fields = values.error.issues.map(({ path }) => path[0]);
    return problems.find((name) => fields.includes(name)) ?? "unavailable";
  }

  const { error } = await writeRecord(values.data, undoId);
  if (error) return "unavailable";

  revalidatePath("/", "layout");
  return null;
}

async function writeRecord(record: z.infer<typeof recordForm>, undoId: string) {
  const supabase = await createClient(undoId);
  const { id, day, name, note } = record;

  if (record.kind === "workouts") {
    const row = { day, name, note, minutes: record.minutes };
    const table = supabase.from("workouts");
    return id ? table.update(row).eq("id", id) : table.insert(row);
  }
  if (record.kind === "pains") {
    const row = { day, name, note, score: record.score };
    const table = supabase.from("pains");
    return id ? table.update(row).eq("id", id) : table.insert(row);
  }
  const row = { day, name, note, taken_at: record.time };
  const table = supabase.from("medicines");
  return id ? table.update(row).eq("id", id) : table.insert(row);
}

export async function deleteRecord(
  kind: RecordKind,
  id: string,
  undoId: string,
) {
  const supabase = await createClient(undoId);
  const { error } = await supabase
    .from(z.enum(recordKinds).parse(kind))
    .delete()
    .eq("id", z.uuid().parse(id));
  if (error) throw error;

  revalidatePath("/", "layout");
}
