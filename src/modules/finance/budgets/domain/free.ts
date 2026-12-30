import { daysBetween } from "@/shared/utils/date";

type MonthMoney = {
  receivedCents: number;
  /** Only your share of what is split. */
  spentCents: number;
  /** Repeating payments of this month that are not confirmed yet. */
  comingCents: number;
  /** Put aside for goals this month, less what was taken back. */
  setAsideCents: number;
};

export type FreeMoney = { cents: number; perDayCents: number; lastDay: string };

/**
 * "Livre este mês": what came in, less what was spent and what is still going
 * to be paid or was set aside. Per day, it counts today and is rounded down. Before any money
 * comes in there is nothing to divide, so it gives null.
 */
export function countFree(
  { receivedCents, spentCents, comingCents, setAsideCents }: MonthMoney,
  today: string,
  lastDay: string,
): FreeMoney | null {
  if (receivedCents === 0) return null;

  const cents = receivedCents - spentCents - comingCents - setAsideCents;
  const days = daysBetween(today, lastDay) + 1;

  return {
    cents,
    perDayCents: Math.max(0, Math.floor(cents / days)),
    lastDay,
  };
}
