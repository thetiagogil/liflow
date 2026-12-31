import { expect, test } from "vitest";
import { forecastGoal, measureGoal, type Goal } from "./goal";

const goal: Goal = {
  id: "1",
  name: "Casa",
  module: null,
  kind: "money",
  unit: "",
  target: 100000,
  targetDay: "2027-12-31",
  reached: 25000,
};

test("a goal says how much a month it needs, rounded up", () => {
  expect(measureGoal(goal, "2026-12-30")).toEqual({
    ratio: 0.25,
    state: "going",
    perMonth: 6250,
  });
  expect(measureGoal(goal, "2027-05-01").perMonth).toBe(10715);
});

test("in its last month, it needs all that is missing", () => {
  expect(measureGoal(goal, "2027-12-01").perMonth).toBe(75000);
  expect(measureGoal(goal, "2027-11-30").perMonth).toBe(75000);
});

test("a goal is reached, also with more than enough", () => {
  expect(measureGoal({ ...goal, reached: 120000 }, "2028-01-01")).toEqual({
    ratio: 1,
    state: "reached",
    perMonth: 0,
  });
});

test("a goal is late after its date", () => {
  expect(measureGoal(goal, "2028-01-01")).toMatchObject({
    state: "late",
    perMonth: 75000,
  });
});

test("a forecast starts now and ends with the goal", () => {
  expect(forecastGoal(goal, "2026-12-30")).toEqual([
    { month: "2026-12-01", amount: 25000 },
    { month: "2027-04-01", amount: 50000 },
    { month: "2027-08-01", amount: 75000 },
    { month: "2027-12-01", amount: 100000 },
  ]);
  expect(forecastGoal(goal, "2027-12-30")).toHaveLength(2);
});

test("a number needs at most one decimal a month", () => {
  const books = { ...goal, kind: "number", unit: "livros" } as const;

  expect(
    measureGoal({ ...books, target: 1000, reached: 0 }, "2026-12-30").perMonth,
  ).toBe(90);
  expect(
    measureGoal({ ...books, target: 1000, reached: 995 }, "2026-12-30")
      .perMonth,
  ).toBe(5);
});
