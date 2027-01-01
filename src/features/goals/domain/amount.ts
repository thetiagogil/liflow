import { defaultLocale } from "@/shared/i18n/config";
import { showCents, showChange } from "@/shared/utils/money";
import type { Goal } from "./goal";

type Counted = Pick<Goal, "kind" | "unit">;

const numbers = new Intl.NumberFormat(defaultLocale, {
  maximumFractionDigits: 2,
  useGrouping: "always",
});

const changes = new Intl.NumberFormat(defaultLocale, {
  maximumFractionDigits: 2,
  useGrouping: "always",
  signDisplay: "exceptZero",
});

/** An amount of a goal, such as "18,60 €" or "12,5 km". */
export function showAmount({ kind, unit }: Counted, amount: number): string {
  if (kind === "money") return showCents(amount);

  return `${numbers.format(amount / 100)} ${unit}`;
}

/** The same without its unit, for when it is said right after: "3 de 12 livros". */
export function showCount({ kind }: Counted, amount: number): string {
  return kind === "money" ? showCents(amount) : numbers.format(amount / 100);
}

/** An amount with its sign, such as "+2 livros". */
export function showMove({ kind, unit }: Counted, amount: number): string {
  if (kind === "money") return showChange(amount);

  return `${changes.format(amount / 100)} ${unit}`;
}
