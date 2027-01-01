import { expect, test } from "vitest";
import { findPlanOn, findRange, type PlanItem } from "./plan";

const gym: PlanItem = {
  id: "gym",
  title: "Ginásio",
  days: ["mon", "thu"],
  minutes: 45,
  startsOn: "2027-01-04",
  endsOn: null,
};

test("a day has what is planned for it, done or not", () => {
  const plan = {
    items: [gym, { ...gym, id: "water", days: ["mon" as const] }],
    ticks: [
      { itemId: "gym", day: "2027-01-04" },
      { itemId: "gym", day: "2027-01-07" },
    ],
  };
  const show = (day: string) =>
    findPlanOn(plan, day).map(({ id, isDone }) => [id, isDone]);

  expect(show("2027-01-04")).toEqual([
    ["gym", true],
    ["water", false],
  ]);
  expect(show("2027-01-07")).toEqual([["gym", true]]);
  expect(show("2027-01-05")).toEqual([]);
});

test("something counts only from its first day to its last one", () => {
  const plan = { items: [{ ...gym, endsOn: "2027-01-07" }], ticks: [] };

  expect(findPlanOn(plan, "2026-12-31")).toHaveLength(0);
  expect(findPlanOn(plan, "2027-01-07")).toHaveLength(1);
  expect(findPlanOn(plan, "2027-01-11")).toHaveLength(0);
});

test("days that follow each other are a range, also over a Sunday", () => {
  expect(findRange(["mon", "tue", "wed", "thu", "fri"])).toEqual([
    "mon",
    "fri",
  ]);
  expect(findRange(["mon", "tue", "sun"])).toEqual(["sun", "tue"]);
  expect(findRange(["mon", "wed", "fri"])).toBeNull();
  expect(findRange(["sat", "sun"])).toBeNull();
});
