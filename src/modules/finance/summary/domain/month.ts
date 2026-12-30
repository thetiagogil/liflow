import { addMonths } from "@/shared/utils/date";

/** What a kind and a category add up to in a month. */
export type MonthTotal = {
  /** The first day of the month. */
  month: string;
  kind: string;
  categoryId: string | null;
  cents: number;
};

/** The same number in the months before. */
export type Before = {
  lastCents: number;
  averageCents: number;
  /** How many months the average is of. */
  months: number;
};

type Compared = { cents: number; before: Before | null };

export type Month = {
  spentCents: number;
  receivedCents: number;
  /** Null when there is nothing before this month. */
  spentBefore: Before | null;
  receivedBefore: Before | null;
  /** What was spent in each category, the biggest first. */
  categories: ({ id: string | null; name: string | null } & Compared)[];
};

/** The average is of this many months before, at most. */
export const monthsBefore = 6;

/**
 * Compares a month with the ones before. The average starts in the first of
 * those months that has something, so a new person doesn't get empty months
 * in it. An empty month after that counts as zero.
 */
export function compareMonth(
  month: string,
  totals: MonthTotal[],
  names: Map<string, string>,
): Month {
  const earlier = totals.map((one) => one.month).filter((one) => one < month);
  const first = earlier.sort()[0];
  const last = addMonths(month, -1);
  const months = first === undefined ? 0 : countMonths(first, month);

  const compare = (rows: MonthTotal[]): Compared => {
    const add = (some: MonthTotal[]) =>
      some.reduce((sum, { cents }) => sum + cents, 0);

    return {
      cents: add(rows.filter((row) => row.month === month)),
      before:
        months === 0
          ? null
          : {
              lastCents: add(rows.filter((row) => row.month === last)),
              averageCents: Math.round(
                add(rows.filter((row) => row.month < month)) / months,
              ),
              months,
            },
    };
  };

  const expenses = totals.filter(({ kind }) => kind === "expense");
  const spent = compare(expenses);
  const received = compare(totals.filter(({ kind }) => kind === "income"));
  const ids = [...new Set(expenses.map(({ categoryId }) => categoryId))];

  return {
    spentCents: spent.cents,
    receivedCents: received.cents,
    spentBefore: spent.before,
    receivedBefore: received.before,
    categories: ids
      .map((id) => ({
        id,
        name: names.get(id ?? "") ?? null,
        ...compare(expenses.filter(({ categoryId }) => categoryId === id)),
      }))
      .sort((a, b) => b.cents - a.cents),
  };
}

function countMonths(from: string, to: string) {
  const count = (day: string) =>
    Number(day.slice(0, 4)) * 12 + Number(day.slice(5, 7));

  return count(to) - count(from);
}
