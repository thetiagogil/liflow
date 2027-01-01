import { expect, test } from "vitest";
import { addUpList, isListDone, type List, type ListItem } from "./list";

const item = (
  plannedCents: number | null,
  realCents: number | null,
  isDone = realCents !== null,
): ListItem => ({
  id: "1",
  name: "Livro",
  isDone,
  personId: null,
  personName: null,
  plannedCents,
  realCents,
  entryId: null,
});

test("a list adds up what was planned and what it cost, apart", () => {
  const items = [
    item(2000, 1890),
    item(1500, null),
    item(null, 500),
    item(null, null, true),
  ];

  expect(addUpList(items)).toEqual({
    plannedCents: 3500,
    realCents: 2390,
    left: 1,
  });
});

test("an empty list adds up to nothing", () => {
  expect(addUpList([])).toEqual({ plannedCents: 0, realCents: 0, left: 0 });
});

test("a list is done when all of it is ticked, and a trip after its last day", () => {
  const list: List = {
    id: "1",
    kind: "general",
    name: "Casa",
    year: null,
    day: null,
    items: [item(2000, 1890)],
    trip: null,
  };
  const trip = {
    ...list,
    items: [],
    trip: {
      lastDay: "2027-03-14",
      budgetCents: null,
      ownCents: 0,
      fullCents: 0,
    },
  };

  expect(isListDone(list, "2027-01-01")).toBe(true);
  expect(isListDone({ ...list, items: [] }, "2027-01-01")).toBe(false);
  expect(
    isListDone(
      { ...list, items: [...list.items, item(1, null)] },
      "2027-01-01",
    ),
  ).toBe(false);
  expect(isListDone(trip, "2027-03-14")).toBe(false);
  expect(isListDone(trip, "2027-03-15")).toBe(true);
});
