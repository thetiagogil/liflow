import { expect, test } from "vitest";
import { trackNames } from "./agreement";
import { findDue, firstAskDays, readAskDays } from "./ask-days";

const all = { tracks: [...trackNames], askDays: firstAskDays, logged: [] };

test("only what has this day of the week is still to log", () => {
  // A Wednesday and a Thursday.
  expect(findDue({ ...all, day: "2026-12-30" })).toEqual([
    "weight",
    "sleep",
    "food",
  ]);
  expect(findDue({ ...all, day: "2026-12-31" })).toEqual(["sleep", "food"]);
});

test("what is logged or turned off is not asked for", () => {
  expect(
    findDue({
      ...all,
      day: "2026-12-30",
      tracks: ["weight", "food", "pains"],
      logged: ["weight"],
    }),
  ).toEqual(["food"]);
});

test("the days are read from their names", () => {
  expect(readAskDays(["workouts-thu", "workouts-tue"])).toEqual({
    weight: [],
    sleep: [],
    food: [],
    workouts: ["tue", "thu"],
    pains: [],
    medicines: [],
  });
});
