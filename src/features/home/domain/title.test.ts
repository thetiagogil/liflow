import { expect, test } from "vitest";
import { chooseTitle } from "./title";

test.each([
  [2, 0, "toLog"],
  [1, 3, "toLog"],
  [0, 1, "allLogged"],
  [0, 0, "nothing"],
])("with %i to log and %i logged, it shows %j", (toLog, logged, title) => {
  expect(chooseTitle({ toLog, logged, planned: 0, done: 0 })).toBe(title);
});

test.each([
  [0, 1, "toDo"],
  [1, 3, "toDo"],
  [0, 3, "allDone"],
])("with %i to log and %i of 3 done, it shows %j", (toLog, done, title) => {
  expect(chooseTitle({ toLog, logged: 1, planned: 3, done })).toBe(title);
});
