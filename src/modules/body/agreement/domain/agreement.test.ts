import { expect, test } from "vitest";
import { findHiddenPages, trackNames } from "./agreement";

test("a page is hidden when nothing on it is logged", () => {
  expect(findHiddenPages([...trackNames])).toEqual([]);
  expect(findHiddenPages(["weight", "pains"])).toEqual([
    "/body/food",
    "/body/workouts",
  ]);
  expect(findHiddenPages([])).toEqual([
    "/body/plan",
    "/body/weight",
    "/body/food",
    "/body/workouts",
    "/body/health",
  ]);
});
