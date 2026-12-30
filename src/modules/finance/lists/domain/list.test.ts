import { expect, test } from "vitest";
import { addUpList, type ListItem } from "./list";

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
