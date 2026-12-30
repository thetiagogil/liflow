import type { Before } from "../../summary/domain/month";

export type Budget = { categoryId: string; cents: number };

type Spent = {
  id: string | null;
  name: string | null;
  cents: number;
  before: Before | null;
};

export type SpentOfLimit = Spent & { limitCents: number | null };

/** What was spent in each category, with its limit, also where nothing was. */
export function compareWithLimits(
  spent: Spent[],
  budgets: Budget[],
  categories: { id: string; name: string }[],
): SpentOfLimit[] {
  const limits = new Map(budgets.map((one) => [one.categoryId, one.cents]));
  const unspent = categories
    .filter(({ id }) => limits.has(id) && !spent.some((one) => one.id === id))
    .map(({ id, name }) => ({ id, name, cents: 0, before: null }));

  return [...spent, ...unspent].map((one) => ({
    ...one,
    limitCents: limits.get(one.id ?? "") ?? null,
  }));
}
