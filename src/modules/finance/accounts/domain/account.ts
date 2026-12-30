import type { IconName } from "@/shared/components/icon";
import type { TileColour } from "@/shared/components/tile";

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

/** The picture of each kind. The bar on Contas has the same colours. */
export const accountLooks: Record<
  AccountKind,
  { icon: IconName; colour: TileColour }
> = {
  bank: { icon: "bank", colour: "finance" },
  cash: { icon: "wallet", colour: "orange" },
  meal_card: { icon: "food", colour: "teal" },
  investment: { icon: "summary", colour: "violet" },
};

/** An archived account keeps its movements, but isn't money you have. */
export function sumBalances(accounts: Account[]) {
  return accounts
    .filter(({ isArchived }) => !isArchived)
    .reduce((total, { balanceCents }) => total + balanceCents, 0);
}
