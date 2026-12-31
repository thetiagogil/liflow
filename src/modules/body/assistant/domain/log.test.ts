import { expect, test } from "vitest";
import { addDays, today } from "@/shared/utils/date";
import { changedLogs, fromRow, newLogs, period, toRow } from "./log";

const day = "2026-12-30";

test("a log becomes a row and comes back the same", () => {
  const logs = [
    { track: "weight", day, kilos: 78.1 },
    { track: "sleep", day, bedAt: "23:30", wokeAt: "07:00", rested: 4 },
    { track: "medicines", day, name: "Vitamin", takenAt: "09:00", note: "" },
  ];

  expect(logs.map(toRow)).toEqual([
    { track: "weight", day, grams: 78100 },
    { track: "sleep", day, bed_at: "23:30", woke_at: "07:00", rested: 4 },
    { track: "medicines", day, name: "Vitamin", taken_at: "09:00", note: "" },
  ]);
  expect(logs.map(toRow).map(fromRow)).toEqual(logs);
});

test("hours are shown without seconds, and weights in whole steps", () => {
  expect(fromRow({ bed_at: "23:30:00", woke_at: null })).toEqual({
    bedAt: "23:30",
    wokeAt: null,
  });
  expect(toRow({ kilos: 78.14 })).toEqual({ grams: 78100 });
});

test("what makes no sense is refused", () => {
  const accepts = (log: object) => newLogs.safeParse({ logs: [log] }).success;

  expect(accepts({ track: "weight", day, kilos: 78.1 })).toBe(true);
  expect(accepts({ track: "weight", day, kilos: 781 })).toBe(false);
  expect(
    accepts({ track: "weight", day: addDays(today(), 1), kilos: 78 }),
  ).toBe(false);
  expect(accepts({ track: "sleep", day })).toBe(false);
  expect(accepts({ track: "sleep", day, bedAt: "24:10" })).toBe(false);
  expect(accepts({ track: "mood", day })).toBe(false);
  expect(newLogs.safeParse({ logs: [] }).success).toBe(false);
});

test("a workout is changed by its id", () => {
  const workout = { track: "workouts", day, name: "Run", minutes: 30 };

  expect(changedLogs.safeParse({ logs: [workout] }).success).toBe(false);
});

test("a period has 1 to 31 days", () => {
  const accepts = (from: string, to: string) =>
    period.safeParse({ from, to }).success;

  expect(accepts("2026-12-01", "2026-12-01")).toBe(true);
  expect(accepts("2026-12-01", "2026-12-31")).toBe(true);
  expect(accepts("2026-12-01", "2027-01-01")).toBe(false);
  expect(accepts("2026-12-02", "2026-12-01")).toBe(false);
});
