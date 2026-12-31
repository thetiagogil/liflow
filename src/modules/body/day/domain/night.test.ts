import { expect, test } from "vitest";
import { countSleep } from "./night";

test.each([
  ["23:30", "07:00", 450],
  ["00:15", "07:00", 405],
  ["14:00", "15:30", 90],
  ["", "07:00", null],
  ["23:30", "", null],
])("from %s to %s is %s minutes", (bedAt, wokeAt, minutes) => {
  expect(countSleep({ bedAt, wokeAt })).toBe(minutes);
});
