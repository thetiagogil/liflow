import type { useTranslations } from "next-intl";
import { showCents, showChange } from "@/shared/utils/money";

/** The kinds a person writes. */
export const writtenKinds = ["expense", "income", "transfer"] as const;

/** Gains and losses come from the value of an investment. */
export const entryKinds = [...writtenKinds, "gain", "loss"] as const;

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

/** What the entry did to its account: below zero when money went out. */
function signedCents({ kind, cents }: Entry) {
  return kind === "income" || kind === "gain" ? cents : -cents;
}

/** Transfers, gains and losses are never spent or received. */
function isSpentOrReceived({ kind }: Entry) {
  return kind === "expense" || kind === "income";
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
 * Groups entries by day, in the order they come, with what was received less
 * what was spent. When there are more in the
 * database, the last day may not be complete, so it waits for the next page.
 */
export function groupByDay(entries: Entry[], hasMore = false) {
  const days = [...Map.groupBy(entries, ({ day }) => day)].map(
    ([day, ofDay]) => ({
      day,
      entries: ofDay,
      totalCents: ofDay
        .filter(isSpentOrReceived)
        .reduce((total, one) => total + signedCents(one), 0),
    }),
  );

  return hasMore && days.length > 1 ? days.slice(0, -1) : days;
}
