import type { useTranslations } from "next-intl";
import { showCents, showChange } from "@/shared/utils/money";

export const entryKinds = ["expense", "income", "transfer"] as const;

export type EntryKind = (typeof entryKinds)[number];

export type Entry = {
  id: string;
  kind: EntryKind;
  cents: number;
  day: string;
  accountId: string;
  accountName: string;
  /** Where a transfer arrives. */
  toAccountId: string | null;
  toAccountName: string | null;
  categoryId: string | null;
  categoryName: string | null;
  note: string;
};

/**
 * What the entry did to all the money together: below zero when it went out,
 * and nothing for a transfer.
 */
function signedCents({ kind, cents }: Entry) {
  if (kind === "transfer") return 0;

  return kind === "income" ? cents : -cents;
}

/** The words and the amount of an entry in a list. */
export function describeEntry(
  entry: Entry,
  t: ReturnType<typeof useTranslations<"finance.entries">>,
) {
  const { kind, note, accountName, toAccountName } = entry;
  const title = note || entry.categoryName || t(`kinds.${kind}`);

  if (toAccountName !== null) {
    return {
      title,
      detail: t("fromTo", { from: accountName, to: toAccountName }),
      value: showCents(entry.cents),
    };
  }

  return {
    title,
    detail: [note && entry.categoryName, accountName]
      .filter(Boolean)
      .join(", "),
    value: showChange(signedCents(entry)),
  };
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
