import { expect, test } from "vitest";
import {
  addDays,
  addMonths,
  daysBetween,
  monthEnd,
  monthStart,
  readDayName,
  readMonthName,
  showBriefDay,
  showDay,
  showMonth,
  showPeriod,
  showRecentDay,
  showWeek,
  today,
  weekStart,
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

test("shows a day in few letters, for a row", () => {
  expect(showBriefDay("2026-12-30", "2026")).toBe("qua, 30 dez");
  expect(showBriefDay("2026-12-26", "2027")).toBe("sáb, 26 dez 2026");
  expect(showBriefDay("2027-03-01", "2027")).toBe("seg, 1 mar");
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

test.each([
  ["2026-12-28", "2026-12-28"],
  ["2026-12-30", "2026-12-28"],
  ["2027-01-03", "2026-12-28"],
  ["2027-01-04", "2027-01-04"],
])("the week of %s starts on %s", (day, monday) => {
  expect(weekStart(day)).toBe(monday);
});

test("shows a week in words, without the year", () => {
  expect(showWeek("2027-01-14")).toBe("11–17 de janeiro");
  expect(showWeek("2027-01-01").replace(/\s/g, " ")).toBe(
    "28 de dezembro – 3 de janeiro",
  );
});

test.each([
  ["2026-12-14", "2026-12-14"],
  ["2027-01-14", "2026-12-30"],
  ["2026-02-30", "2026-12-30"],
  ["ontem", "2026-12-30"],
  [undefined, "2026-12-30"],
])("the address day %s opens %s", (text, day) => {
  expect(readDayName(text, "2026-12-30")).toBe(day);
});

test.each([
  ["2026-12-30", "Quarta, 30 de dezembro"],
  ["2027-03-02", "Terça, 2 de março"],
  ["2026-03-02", "Segunda, 2 de março de 2026"],
])("the year of %s is only there when it is not close", (day, text) => {
  expect(showRecentDay(day, "2027-01-01")).toBe(text);
});
