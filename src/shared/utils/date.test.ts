import { expect, test } from "vitest";
import { daysBetween, monthStart, showDay, showMonth, today } from "./date";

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
