export const entryKinds = ["expense", "income"] as const;

export type EntryKind = (typeof entryKinds)[number];

export type Entry = {
  id: string;
  kind: EntryKind;
  cents: number;
  day: string;
  accountId: string;
  accountName: string;
  categoryId: string | null;
  categoryName: string | null;
  note: string;
};

/** What the entry did to the money: below zero when it went out. */
export function signedCents({ kind, cents }: Pick<Entry, "kind" | "cents">) {
  return kind === "income" ? cents : -cents;
}

/** The words of an entry in a list. */
export function describeEntry(entry: Entry, kindName: string) {
  const title = entry.note || entry.categoryName || kindName;
  const detail = [entry.note && entry.categoryName, entry.accountName]
    .filter(Boolean)
    .join(", ");

  return { title, detail };
}

/**
 * Groups entries by day, in the order they come. When there are more in the
 * database, the last day may not be complete, so it waits for the next page.
 */
export function groupByDay(entries: Entry[], hasMore = false) {
  const days = [...Map.groupBy(entries, ({ day }) => day)].map(
    ([day, ofDay]) => ({
      day,
      entries: ofDay,
      totalCents: ofDay.reduce((total, one) => total + signedCents(one), 0),
    }),
  );

  return hasMore && days.length > 1 ? days.slice(0, -1) : days;
}
