import { expect, test } from "vitest";
import type { Workout } from "../../records/domain/record";
import { groupByWeek, rankWorkouts, sumMinutes } from "./training";

const workout = (day: string, name: string, minutes: number): Workout => ({
  kind: "workouts",
  id: `${day} ${name}`,
  day,
  name,
  note: "",
  minutes,
});

const workouts = [
  workout("2026-12-29", "Corrida", 30),
  workout("2026-12-28", "Ginásio", 50),
  workout("2026-12-27", "corrida", 35),
];

test("workouts are grouped by week, from Monday", () => {
  expect(
    groupByWeek(workouts).map((week) => [
      week.monday,
      sumMinutes(week.workouts),
    ]),
  ).toEqual([
    ["2026-12-28", 80],
    ["2026-12-21", 35],
  ]);
});

test("the one with the most time comes first, however it is written", () => {
  expect(rankWorkouts(workouts)).toEqual([
    { name: "Corrida", count: 2, minutes: 65 },
    { name: "Ginásio", count: 1, minutes: 50 },
  ]);
});
