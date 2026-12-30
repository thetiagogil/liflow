import type { IconName } from "@/shared/components/icon";
import type { TileColour } from "@/shared/components/tile";

export type CategoryLook = { icon: IconName; colour: TileColour };

/** The categories that everyone starts with. */
const known: Record<string, CategoryLook> = {
  Supermercado: { icon: "cart", colour: "green" },
  Restaurantes: { icon: "food", colour: "red" },
  Casa: { icon: "home", colour: "violet" },
  Transportes: { icon: "train", colour: "steel" },
  Saúde: { icon: "heart", colour: "teal" },
  Compras: { icon: "bag", colour: "pink" },
  Lazer: { icon: "ticket", colour: "orange" },
  "Outras despesas": { icon: "tag", colour: "muted" },
  Ordenado: { icon: "wallet", colour: "green" },
  "Outras receitas": { icon: "plus", colour: "green" },
};

const others: TileColour[] = [
  "violet",
  "green",
  "orange",
  "pink",
  "teal",
  "steel",
];

/** The picture of a category. One with a new name always gets the same colour. */
export function findLook(name: string | null): CategoryLook {
  if (name === null) return { icon: "tag", colour: "muted" };

  const sum = Array.from(name).reduce(
    (total, letter) => total + (letter.codePointAt(0) ?? 0),
    0,
  );

  return known[name] ?? { icon: "tag", colour: others[sum % others.length]! };
}
