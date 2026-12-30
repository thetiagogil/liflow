import { daysBetween } from "@/shared/utils/date";
import type { Account } from "../../accounts/domain/account";

const daysUntilNext = 7;

/** What an investment is worth changes by itself, so it isn't compared. */
export function canBeChecked({ kind, isArchived }: Account) {
  return !isArchived && kind !== "investment";
}

/** Whether it is time to compare this account with the real one again. */
export function isCheckDue(account: Account, today: string) {
  // The starting balance was right on the day the account was added.
  const last = account.checkedOn ?? account.addedOn;

  return canBeChecked(account) && daysBetween(last, today) > daysUntilNext;
}
