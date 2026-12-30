import { expect, test } from "vitest";
import {
  findOnDay,
  groupByDay,
  listWeeks,
  readMonthName,
  type CalendarItem,
} from "./month";

test("a month starts on Monday and leaves other months out", () => {
  // 1 January 2027 is a Friday.
  const weeks = listWeeks("2027-01-01");

  expect(weeks).toHaveLength(5);
  expect(weeks[0]).toEqual([
    null,
    null,
    null,
    null,
    "2027-01-01",
    "2027-01-02",
    "2027-01-03",
  ]);
  expect(weeks[4]?.[6]).toBe("2027-01-31");
});

test.each([
  // From Monday 1 to Sunday 28: exactly four weeks.
  ["2027-02-01", 4],
  // 1 August 2027 is a Sunday.
  ["2027-08-01", 6],
])("%s has %i weeks", (month, weeks) => {
  expect(listWeeks(month)).toHaveLength(weeks);
});

test.each([
  ["2027-01", "2027-01-01"],
  ["2027-13", "2026-12-01"],
  ["agora", "2026-12-01"],
  [undefined, "2026-12-01"],
  [["2027-01"], "2026-12-01"],
])("the address %j opens %s", (text, month) => {
  expect(readMonthName(text, "2026-12-30")).toBe(month);
});

const item = (title: string, day: string, lastDay?: string): CalendarItem => ({
  title,
  day,
  lastDay,
  href: "/",
  module: null,
});

test("a trip is on all its days, and in the list only once", () => {
  const items = [
    item("Renda", "2027-01-03"),
    item("Viagem", "2026-12-30", "2027-01-03"),
  ];

  expect(findOnDay(items, "2027-01-02").map(({ title }) => title)).toEqual([
    "Viagem",
  ]);
  expect(findOnDay(items, "2027-01-03")).toHaveLength(2);
  expect(findOnDay(items, "2027-01-04")).toHaveLength(0);
  expect(
    groupByDay(items, "2027-01-01").map(({ day, items: all }) => [
      day,
      ...all.map(({ title }) => title),
    ]),
  ).toEqual([
    ["2027-01-01", "Viagem"],
    ["2027-01-03", "Renda"],
  ]);
});
