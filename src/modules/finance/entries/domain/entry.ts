import type { useTranslations } from "next-intl";
import { today } from "@/shared/utils/date";
import { showCents, showChange } from "@/shared/utils/money";

/** The kinds a person writes. */
export const writtenKinds = ["expense", "income", "transfer"] as const;

/**
 * Gains and losses come from the value of an investment, and paybacks from what
 * a person owes.
 */
export const entryKinds = [
  ...writtenKinds,
  "gain",
  "loss",
  "payback_in",
  "payback_out",
] as const;

export type EntryKind = (typeof entryKinds)[number];

export type Entry = {
  id: string;
  kind: EntryKind;
  cents: number;
  day: string;
  /** What is left for the person of the app, after a split. */
  ownCents: number;
  /** No account when someone else paid. */
  accountId: string | null;
  accountName: string | null;
  /** Who paid an expense instead, or who a payback is with. */
  personId: string | null;
  personName: string | null;
  tripId: string | null;
  splits: { personId: string; cents: number }[];
  /** Where a transfer arrives. */
  toAccountId: string | null;
  toAccountName: string | null;
  categoryId: string | null;
  categoryName: string | null;
  note: string;
};

const comesIn: EntryKind[] = ["income", "gain", "payback_in"];

/** Money that came in, which is shown in green. */
export function isComingIn({ kind }: Entry) {
  return comesIn.includes(kind);
}

/** Below zero when money went out. Of a split, only the own part. */
function signedCents(entry: Entry) {
  return isComingIn(entry) ? entry.ownCents : -entry.ownCents;
}

/** Transfers, gains, losses and paybacks are never spent or received. */
function isSpentOrReceived({ kind }: Entry) {
  return kind === "expense" || kind === "income";
}

/** The words and the amount of an entry in a list, also in two columns. */
export function describeEntry(
  entry: Entry,
  t: ReturnType<typeof useTranslations<"finance.entries">>,
) {
  const { kind, note, accountName, toAccountName, personName } = entry;
  const title = note || entry.categoryName || t(`kinds.${kind}`);

  if (accountName !== null && toAccountName !== null) {
    const detail = t("fromTo", { from: accountName, to: toAccountName });

    return {
      title,
      detail,
      columns: [t(`kinds.${kind}`), detail],
      value: showCents(entry.cents),
    };
  }

  const others = [
    personName &&
      (kind === "expense" ? t("paidBy", { name: personName }) : personName),
    accountName,
    entry.ownCents !== entry.cents &&
      t("partOf", { amount: showCents(entry.cents) }),
  ];

  return {
    title,
    detail: [note && entry.categoryName, ...others].filter(Boolean).join(", "),
    columns: [
      entry.categoryName ?? t(`kinds.${kind}`),
      others.filter(Boolean).join(", "),
    ],
    value: showChange(signedCents(entry)),
  };
}

/** Says when a day is still to come, because the balances don't count it yet. */
export function describeDay(
  day: string,
  text: string,
  t: ReturnType<typeof useTranslations<"finance.entries">>,
) {
  return day > today() ? t("future", { day: text }) : text;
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
