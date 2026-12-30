import { expect, test } from "vitest";
import { forecastGoal, measureGoal, type Goal } from "./goal";

const goal: Goal = {
  id: "1",
  name: "Casa",
  module: null,
  targetCents: 100000,
  targetDay: "2027-12-31",
  savedCents: 25000,
};

test("a goal says how much a month it needs, rounded up", () => {
  expect(measureGoal(goal, "2026-12-30")).toEqual({
    ratio: 0.25,
    state: "going",
    perMonthCents: 6250,
  });
  expect(measureGoal(goal, "2027-05-01").perMonthCents).toBe(10715);
});

test("in its last month, it needs all that is missing", () => {
  expect(measureGoal(goal, "2027-12-01").perMonthCents).toBe(75000);
  expect(measureGoal(goal, "2027-11-30").perMonthCents).toBe(75000);
});

test("a goal is reached, also with more than enough", () => {
  expect(measureGoal({ ...goal, savedCents: 120000 }, "2028-01-01")).toEqual({
    ratio: 1,
    state: "reached",
    perMonthCents: 0,
  });
});

test("a goal is late after its date", () => {
  expect(measureGoal(goal, "2028-01-01")).toMatchObject({
    state: "late",
    perMonthCents: 75000,
  });
});

test("a forecast starts now and ends with the goal", () => {
  expect(forecastGoal(goal, "2026-12-30")).toEqual([
    { month: "2026-12-01", cents: 25000 },
    { month: "2027-04-01", cents: 50000 },
    { month: "2027-08-01", cents: 75000 },
    { month: "2027-12-01", cents: 100000 },
  ]);
  expect(forecastGoal(goal, "2027-12-30")).toHaveLength(2);
});
