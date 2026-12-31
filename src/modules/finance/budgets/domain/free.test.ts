import { expect, test } from "vitest";
import { countFree } from "./free";

const month = {
  receivedCents: 100000,
  expectedCents: 0,
  spentCents: 40000,
  comingCents: 9990,
  setAsideCents: 0,
};

test("what came in, less what was spent and what is still to pay", () => {
  expect(countFree(month, "2026-12-30", "2026-12-31")).toEqual({
    cents: 50010,
    perDayCents: 25005,
    lastDay: "2026-12-31",
    expectedCents: 0,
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

test("there is nothing to say in a month without income", () => {
  expect(
    countFree({ ...month, receivedCents: 0 }, "2026-12-30", "2026-12-31"),
  ).toBeNull();
});

test("income that is planned counts before it comes in", () => {
  expect(
    countFree(
      { ...month, receivedCents: 0, expectedCents: 100000 },
      "2027-01-01",
      "2027-01-31",
    ),
  ).toMatchObject({ cents: 50010, expectedCents: 100000 });
});

test("money set aside is not free, and money taken back is again", () => {
  const free = (setAsideCents: number) =>
    countFree({ ...month, setAsideCents }, "2026-12-30", "2026-12-31")?.cents;

  expect(free(10000)).toBe(40010);
  expect(free(-10000)).toBe(60010);
});
