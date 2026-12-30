import { expect, test } from "vitest";
import { addUpRepeats, daysAhead } from "./repeat";

test("weeks, months and years add up to one total", () => {
  expect(
    addUpRepeats([
      { cents: 1000, every: "week" },
      { cents: 2990, every: "month" },
      { cents: 12000, every: "year" },
    ]),
  ).toEqual({ yearCents: 99880, monthCents: 8323 });
});

test("nothing repeats", () => {
  expect(addUpRepeats([])).toEqual({ yearCents: 0, monthCents: 0 });
});

test("a subscription shows earlier than a bill", () => {
  expect(daysAhead({ type: "subscription" })).toBeGreaterThan(
    daysAhead({ type: "bill" }),
  );
});
