export const repeatTypes = ["subscription", "bill", "income"] as const;

type RepeatType = (typeof repeatTypes)[number];

export const repeatSteps = ["week", "month", "year"] as const;

export type RepeatStep = (typeof repeatSteps)[number];

export type Repeat = {
  id: string;
  type: RepeatType;
  name: string;
  cents: number;
  accountId: string;
  categoryId: string | null;
  every: RepeatStep;
  nextDay: string;
};

/** One date of a repeat that is still to come. */
export type ComingRepeat = { repeat: Repeat; day: string };

const timesPerYear = { week: 52, month: 12, year: 1 };

/** What these repeats add up to, in a year and in a month of it. */
export function addUpRepeats(repeats: Pick<Repeat, "cents" | "every">[]) {
  const yearCents = repeats.reduce(
    (sum, { cents, every }) => sum + cents * timesPerYear[every],
    0,
  );

  return { yearCents, monthCents: Math.round(yearCents / 12) };
}

/** How many days before its date a repeat shows on Início. */
export function daysAhead({ type }: Pick<Repeat, "type">) {
  // Enough time to cancel a subscription before it renews.
  return type === "subscription" ? 14 : 7;
}
