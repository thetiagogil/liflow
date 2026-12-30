import { expect, test } from "vitest";
import {
  addDays,
  addMonths,
  daysBetween,
  monthEnd,
  monthStart,
  readMonthName,
  showDay,
  showMonth,
  showPeriod,
  today,
} from "./date";

test("a day starts at midnight in Portugal, also in summer", () => {
  expect(today(new Date("2026-12-30T23:59:00Z"))).toBe("2026-12-30");
  expect(today(new Date("2026-07-01T23:30:00Z"))).toBe("2026-07-02");
});

test("shows a day and a month in words", () => {
  expect(showDay("2026-12-30", "2026")).toBe("Quarta, 30 de dezembro");
  expect(showDay("2026-12-26", "2027")).toBe("Sábado, 26 de dezembro de 2026");
  expect(showMonth("2026-12-01")).toBe("Dezembro");
  expect(monthStart("2026-12-30")).toBe("2026-12-01");
});

test("counts days, also when the clock changes", () => {
  expect(daysBetween("2026-12-23", "2026-12-30")).toBe(7);
  expect(daysBetween("2026-03-28", "2026-03-30")).toBe(2);
});

test.each([
  ["2026-12-30", "2026-12-31"],
  ["2027-02-01", "2027-02-28"],
  ["2028-02-29", "2028-02-29"],
  ["2027-04-30", "2027-04-30"],
])("the month of %s ends on %s", (day, end) => {
  expect(monthEnd(day)).toBe(end);
});

test("adds days over a month and a year", () => {
  expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
  expect(addDays("2027-03-01", -1)).toBe("2027-02-28");
});

test("shows two days as one period", () => {
  expect(showPeriod("2027-01-19", "2027-01-22")).toBe(
    "19–22 de janeiro de 2027",
  );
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

test("adds months over a year", () => {
  expect(addMonths("2026-12-01", 1)).toBe("2027-01-01");
  expect(addMonths("2027-02-01", -6)).toBe("2026-08-01");
});
