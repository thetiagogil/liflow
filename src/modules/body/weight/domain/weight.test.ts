import { expect, test } from "vitest";
import {
  averageWeeks,
  gramsToText,
  parseGrams,
  showKilosChange,
} from "./weight";

test.each([
  ["78,1", 78_100],
  ["78.1", 78_100],
  [" 78 kg ", 78_000],
  ["102,5", 102_500],
  ["7", null],
  ["78,", null],
  ["78,15", null],
  ["19,9", null],
  ["401", null],
  ["", null],
  ["setenta", null],
])("the text %s is %s grams", (text, grams) => {
  expect(parseGrams(text)).toBe(grams);
});

test("a weight goes back to the text it came from", () => {
  expect(gramsToText(78_000)).toBe("78,0");
  expect(parseGrams(gramsToText(78_100))).toBe(78_100);
});

test("a change has its sign, and none when it rounds to nothing", () => {
  const show = (grams: number) => showKilosChange(grams).replace(/\s/g, " ");

  expect(show(500)).toBe("+0,5 kg");
  expect(show(-1400)).toBe("−1,4 kg");
  expect(show(-40)).toBe("0,0 kg");
});

test("a week counts only the days with a weight", () => {
  expect(
    averageWeeks([
      { day: "2026-12-26", grams: 79_000 },
      { day: "2026-12-28", grams: 78_000 },
      { day: "2027-01-03", grams: 77_000 },
    ]),
  ).toEqual([
    { monday: "2026-12-28", grams: 77_500 },
    { monday: "2026-12-21", grams: 79_000 },
  ]);
});
