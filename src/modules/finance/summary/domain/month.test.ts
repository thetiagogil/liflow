import { expect, test } from "vitest";
import { compareMonth, type MonthTotal } from "./month";

const names = new Map([
  ["food", "Restaurantes"],
  ["home", "Casa"],
]);

const total = (
  month: string,
  categoryId: string | null,
  cents: number,
  kind = "expense",
): MonthTotal => ({ month: `${month}-01`, kind, categoryId, cents });

test("a month is compared with the one before and the average", () => {
  const month = compareMonth(
    "2027-01-01",
    [
      total("2027-01", "food", 3000),
      total("2027-01", null, 500),
      total("2027-01", null, 90000, "income"),
      // Nothing in November, which still counts.
      total("2026-10", "food", 4000),
      total("2026-10", "home", 1000),
      total("2026-12", "food", 1000),
    ],
    names,
  );

  expect(month).toEqual({
    spentCents: 3500,
    receivedCents: 90000,
    spentBefore: { lastCents: 1000, averageCents: 2000, months: 3 },
    receivedBefore: { lastCents: 0, averageCents: 0, months: 3 },
    categories: [
      {
        id: "food",
        name: "Restaurantes",
        cents: 3000,
        before: { lastCents: 1000, averageCents: 1667, months: 3 },
      },
      {
        id: null,
        name: null,
        cents: 500,
        before: { lastCents: 0, averageCents: 0, months: 3 },
      },
      {
        id: "home",
        name: "Casa",
        cents: 0,
        before: { lastCents: 0, averageCents: 333, months: 3 },
      },
    ],
  });
});

test("the first month has nothing to compare with", () => {
  const month = compareMonth(
    "2027-01-01",
    [total("2027-01", "food", 3000)],
    names,
  );

  expect(month.spentBefore).toBeNull();
  expect(month.categories[0]?.before).toBeNull();
});
