import { z } from "zod";
import { entryKinds } from "./entry";

/** The category filter that finds what has none. */
export const noCategory = "none";

const optional = <T extends z.ZodType>(type: T) =>
  type.optional().catch(undefined);

/** What is asked for in the address. Whatever makes no sense is left out. */
const filters = z.object({
  words: optional(z.string().trim().min(1).max(100)),
  account: optional(z.uuid()),
  category: optional(z.union([z.uuid(), z.literal(noCategory)])),
  kind: optional(z.enum(entryKinds)),
  from: optional(z.iso.date()),
  to: optional(z.iso.date()),
});

export type EntryFilters = z.infer<typeof filters>;

export function readFilters(address: Record<string, unknown>): EntryFilters {
  return Object.fromEntries(
    Object.entries(filters.parse(address)).filter(([, value]) => value),
  );
}

/** The address of Movimentos with these filters. */
export function entriesHref(filters: EntryFilters, show?: number): string {
  const query = new URLSearchParams(filters);
  if (show) query.set("show", String(show));

  return query.size > 0 ? `/finance/entries?${query}` : "/finance/entries";
}

/** The address of one entry. It keeps the filters of the list beside it. */
export function entryHref(id: string, filters: EntryFilters, show?: number) {
  return entriesHref(filters, show).replace(
    "/finance/entries",
    `/finance/entries/${id}`,
  );
}
