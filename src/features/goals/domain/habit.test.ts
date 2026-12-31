import { expect, test } from "vitest";
import { measureHabit, type Habit } from "./habit";

/** A Thursday. Its week starts on the 28th. */
const today = "2026-12-31";

const habit: Habit = {
  id: "1",
  name: "Ler",
  module: null,
  times: 3,
  days: [],
  fullWeeks: [],
};

test.each([
  ["every day, and never done", 7, [], true, true],
  ["three times, with four days left", 3, [], true, false],
  ["four times, with four days left", 4, [], true, true],
  ["four times, done today", 4, ["2026-12-31"], true, true],
  ["twice, already done twice", 2, ["2026-12-28", "2026-12-29"], false, false],
  ["twice, the second one today", 2, ["2026-12-28", "2026-12-31"], true, false],
])("%s", (_, times, days, isOpen, isForToday) => {
  expect(measureHabit({ ...habit, times, days }, today)).toMatchObject({
    isOpen,
    isForToday,
    isDone: days.includes(today),
  });
});

test("the open week never breaks the weeks in a row", () => {
  const fullWeeks = ["2026-12-21", "2026-12-14", "2026-11-30"];

  expect(measureHabit({ ...habit, fullWeeks }, today).streak).toBe(2);
  expect(
    measureHabit({ ...habit, times: 1, days: ["2026-12-28"], fullWeeks }, today)
      .streak,
  ).toBe(3);
  expect(
    measureHabit({ ...habit, fullWeeks: ["2026-12-14"] }, today).streak,
  ).toBe(0);
});
