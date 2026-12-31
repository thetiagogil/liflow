import { expect, test } from "vitest";
import type { Pain } from "../../records/domain/record";
import { averageRest, averageSleep, countPainDays } from "./week";

test("a night without both hours or a rest is left out", () => {
  const nights = [
    { bedAt: "23:00", wokeAt: "07:00", rested: "4" },
    { bedAt: "00:00", wokeAt: "07:00", rested: "" },
    { bedAt: "23:00", wokeAt: "", rested: "1" },
  ];

  expect(averageSleep(nights)).toBe(450);
  expect(averageRest(nights)).toBe(2.5);
  expect(averageSleep([])).toBeNull();
  expect(averageRest([])).toBeNull();
});

test("two pains on a day are one day, and a 0 is none", () => {
  const pain = (day: string, score: number): Pain => ({
    kind: "pains",
    id: "",
    day,
    name: "Costas",
    note: "",
    score,
  });

  expect(
    countPainDays([
      pain("2026-12-28", 3),
      pain("2026-12-28", 5),
      pain("2026-12-29", 0),
      pain("2026-12-30", 1),
    ]),
  ).toBe(2);
});
