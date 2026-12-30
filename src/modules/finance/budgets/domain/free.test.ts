import { expect, test } from "vitest";
import { countFree } from "./free";

const month = { receivedCents: 100000, spentCents: 40000, comingCents: 9990 };

test("what came in, less what was spent and what is still to pay", () => {
  expect(countFree(month, "2026-12-30", "2026-12-31")).toEqual({
    cents: 50010,
    perDayCents: 25005,
    lastDay: "2026-12-31",
  });
});

test("each day is rounded down, and today counts", () => {
  expect(countFree(month, "2026-12-01", "2026-12-31")?.perDayCents).toBe(1613);
  expect(countFree(month, "2026-12-31", "2026-12-31")?.perDayCents).toBe(50010);
});

test("it can be below zero, but no day is", () => {
  expect(
    countFree({ ...month, spentCents: 95000 }, "2026-12-30", "2026-12-31"),
  ).toMatchObject({ cents: -4990, perDayCents: 0 });
});

test("there is nothing to say before any money comes in", () => {
  expect(
    countFree({ ...month, receivedCents: 0 }, "2026-12-30", "2026-12-31"),
  ).toBeNull();
});
