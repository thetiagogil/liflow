import { expect, test } from "vitest";
import { findHiddenPages, pickTracks, trackNames } from "./agreement";

test("a page is hidden when nothing on it is logged", () => {
  expect(findHiddenPages([...trackNames])).toEqual([]);
  expect(findHiddenPages(["weight", "pains"])).toEqual([
    "/fitness/food",
    "/fitness/workouts",
  ]);
  expect(findHiddenPages([])).toEqual([
    "/fitness/plan",
    "/fitness/weight",
    "/fitness/food",
    "/fitness/workouts",
    "/health/wellbeing",
    "/health/appointments",
    "/health/vaccines",
  ]);
});

test("everything is logged in one of the two modules", () => {
  const all = [...trackNames];

  expect(
    [...pickTracks(all, "fitness"), ...pickTracks(all, "health")].toSorted(),
  ).toEqual(all.toSorted());
  expect(pickTracks(["weight", "sleep"], "health")).toEqual(["sleep"]);
});
