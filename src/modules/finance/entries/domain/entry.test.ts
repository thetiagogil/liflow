import { expect, test } from "vitest";
import { groupByDay, type Entry } from "./entry";

function entry(day: string, kind: Entry["kind"], cents: number): Entry {
  return {
    id: `${day}-${cents}`,
    kind,
    cents,
    day,
    accountId: "1",
    ownCents: cents,
    accountName: "Carteira",
    personId: null,
    personName: null,
    tripId: null,
    splits: [],
    toAccountId: null,
    toAccountName: null,
    categoryId: null,
    categoryName: null,
    note: "",
  };
}

const entries = [
  entry("2026-12-30", "expense", 980),
  entry("2026-12-30", "income", 1000),
  entry("2026-12-28", "expense", 500),
  entry("2026-12-28", "transfer", 9000),
  entry("2026-12-28", "gain", 700),
  entry("2026-12-28", "loss", 30),
  entry("2026-12-28", "payback_in", 40),
  { ...entry("2026-12-28", "expense", 80), ownCents: 20 },
];

test("each day adds up what was received and the own part of what was spent", () => {
  expect(groupByDay(entries).map((day) => [day.day, day.totalCents])).toEqual([
    ["2026-12-30", 20],
    ["2026-12-28", -520],
  ]);
});

test("a day that may be incomplete is left for the next page", () => {
  expect(groupByDay(entries, true).map(({ day }) => day)).toEqual([
    "2026-12-30",
  ]);
  expect(groupByDay(entries.slice(0, 2), true)).toHaveLength(1);
});
