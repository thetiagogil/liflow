import { daysBetween } from "@/shared/utils/date";

type MonthMoney = {
  receivedCents: number;
  /** Repeating income of this month that is not confirmed yet. */
  expectedCents: number;
  /** Only your share of what is split. */
  spentCents: number;
  /** Repeating payments of this month that are not confirmed yet. */
  comingCents: number;
  /** Put aside for goals this month, less what was taken back. */
  setAsideCents: number;
};

export type FreeMoney = {
  cents: number;
  perDayCents: number;
  lastDay: string;
  /** The part of it that still has to come in. */
  expectedCents: number;
};

/**
 * "Livre este mês": what came in and is still going to, less what was spent,
 * what is still going to be paid and what was set aside. Per day, it counts
 * today and is rounded down. In a month without any income there is nothing to
 * divide, so it gives null.
 */
export function countFree(
  {
    receivedCents,
    expectedCents,
    spentCents,
    comingCents,
    setAsideCents,
  }: MonthMoney,
  today: string,
  lastDay: string,
): FreeMoney | null {
  const incomeCents = receivedCents + expectedCents;
  if (incomeCents === 0) return null;

  const cents = incomeCents - spentCents - comingCents - setAsideCents;
  const days = daysBetween(today, lastDay) + 1;

  return {
    cents,
    perDayCents: Math.max(0, Math.floor(cents / days)),
    lastDay,
    expectedCents,
  };
}
