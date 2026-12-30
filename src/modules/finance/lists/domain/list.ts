export const listKinds = ["general", "gifts", "trip"] as const;

export type ListKind = (typeof listKinds)[number];

export type ListItem = {
  id: string;
  name: string;
  isDone: boolean;
  personId: string | null;
  personName: string | null;
  plannedCents: number | null;
  /** What it cost: written by hand, or your share of its expense. */
  realCents: number | null;
  entryId: string | null;
};

type Trip = {
  lastDay: string;
  budgetCents: number | null;
  /** Your share of its expenses. */
  ownCents: number;
  /** All of them, also what others pay. */
  fullCents: number;
};

export type List = {
  id: string;
  kind: ListKind;
  /** Empty in a gift list, which has a year instead. */
  name: string;
  year: number | null;
  day: string | null;
  items: ListItem[];
  /** Only in a trip. */
  trip: Trip | null;
};

export type TripName = { id: string; name: string };

/** The translator of "finance.lists". */
type Translator = (key: "giftsOf", values: { year: string }) => string;

export function nameList({ name, year }: List, t: Translator) {
  return year === null ? name : t("giftsOf", { year: String(year) });
}

/** What a list was meant to cost, what it did cost, and what is left to do. */
export function addUpList(items: ListItem[]) {
  return {
    plannedCents: items.reduce(
      (sum, item) => sum + (item.plannedCents ?? 0),
      0,
    ),
    realCents: items.reduce((sum, item) => sum + (item.realCents ?? 0), 0),
    left: items.filter(({ isDone }) => !isDone).length,
  };
}
