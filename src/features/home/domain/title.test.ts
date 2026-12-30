import { expect, test } from "vitest";
import { chooseTitle } from "./title";

test.each([
  [2, 0, "toLog"],
  [1, 3, "toLog"],
  [0, 1, "allLogged"],
  [0, 0, "nothing"],
])("with %i to log and %i logged, it shows %j", (toLog, logged, title) => {
  expect(chooseTitle(toLog, logged)).toBe(title);
});
