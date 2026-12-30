export const accountKinds = [
  "bank",
  "cash",
  "meal_card",
  "investment",
] as const;

export type AccountKind = (typeof accountKinds)[number];

export type Account = {
  id: string;
  name: string;
  kind: AccountKind;
  startingCents: number;
  balanceCents: number;
  isArchived: boolean;
  addedOn: string;
  /** The last day it was compared with the real one. */
  checkedOn: string | null;
};

/** An archived account keeps its movements, but isn't money you have. */
export function sumBalances(accounts: Account[]) {
  return accounts
    .filter(({ isArchived }) => !isArchived)
    .reduce((total, { balanceCents }) => total + balanceCents, 0);
}
