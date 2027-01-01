import { createClient } from "@/platform/supabase/server";
import type { Appointment, Vaccine } from "../domain/care";

/** Every appointment, past and to come. */
export async function readAppointments(): Promise<Appointment[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("appointments")
    .select("id, day, starts_at, name, place, note")
    .order("day", { ascending: false });
  if (error) throw error;

  return data.map(({ starts_at, ...row }) => ({
    kind: "appointments",
    ...row,
    time: starts_at?.slice(0, 5) ?? "",
  }));
}

/** Every vaccine taken, the newest first. */
export async function readVaccines(): Promise<Vaccine[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vaccines")
    .select("id, day, name, next_on, note")
    .order("day", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;

  return data.map(({ next_on, ...row }) => ({
    kind: "vaccines",
    ...row,
    nextDay: next_on,
  }));
}
