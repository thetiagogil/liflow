import { cache } from "react";
import { createClient } from "@/platform/supabase/server";
import type { Category, CategoryKind } from "../domain/category";

/** Every category of the person, also the hidden ones. */
export const readCategories = cache(async (): Promise<Category[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, kind, name, is_hidden")
    .order("created_at");
  if (error) throw error;

  return data.map((row) => ({
    id: row.id,
    kind: row.kind as CategoryKind,
    name: row.name,
    isHidden: row.is_hidden,
  }));
});
