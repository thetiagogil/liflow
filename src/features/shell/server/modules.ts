import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/platform/supabase/server";
import type { ModuleColour } from "@/shared/module";
import { modules } from "../domain/modules";

/** The modules this person uses, in the order of the menus. */
export const readModules = cache(async () => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("modules");
  if (error) throw error;

  const on = data[0]?.modules ?? [];
  return modules.filter(({ colour }) => on.includes(colour));
});

/** Every module and whether it is on, for what can belong to one. */
export async function readAreas() {
  const on = await readModules();

  return modules.map((module) => ({
    name: module.name,
    colour: module.colour,
    isOn: on.includes(module),
  }));
}

/** Sends away who opens an address of a module that is off. */
export async function requireModule(colour: ModuleColour) {
  const on = await readModules();
  if (!on.some((module) => module.colour === colour)) redirect("/modules");
}
