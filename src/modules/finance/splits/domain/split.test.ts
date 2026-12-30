import { expect, test } from "vitest";
import { divide, isEqualSplit, readSplit, type SplitMethod } from "./split";

/** What you and each of the others pay of these cents. */
function parts(
  cents: number,
  method: SplitMethod,
  texts: string[],
  own?: string,
) {
  const others = texts.map((text, index) => ({ person: String(index), text }));
  const split = readSplit(method, others, own);
  const result = split && divide(cents, split);

  return result && [result.ownCents, ...result.others.map((one) => one.cents)];
}

test.each([
  ["even", 1000, "equal", ["", ""], undefined, [334, 333, 333]],
  [
    "two extra cents",
    1001,
    "equal",
    ["", "", ""],
    undefined,
    [251, 250, 250, 250],
  ],
  ["one cent", 1, "equal", [""], undefined, [1, 0]],
  ["exact amounts", 1860, "exact", ["10", "2,5"], undefined, [610, 1000, 250]],
  [
    "an empty amount is nothing",
    1860,
    "exact",
    ["", "2,5"],
    undefined,
    [1610, 0, 250],
  ],
  ["percentages", 1000, "percent", ["33,33"], undefined, [667, 333]],
  ["all for someone else", 1000, "percent", ["100"], undefined, [0, 1000]],
  ["shares", 1000, "shares", ["2", ""], "3", [501, 333, 166]],
  ["none for you", 1000, "shares", ["1"], "0", [0, 1000]],
] as const)("%s", (_name, cents, method, texts, own, expected) => {
  expect(parts(cents, method, [...texts], own)).toEqual(expected);
});

test.each([
  ["more than the total", "exact", ["10,01"]],
  ["more than 100%", "percent", ["60", "50"]],
  ["not a number", "shares", ["two"]],
  ["below zero", "exact", ["-1"]],
] as const)("%s is not a split", (_name, method, texts) => {
  expect(parts(1000, method, [...texts])).toBeNull();
});

test("nobody can have no shares at all", () => {
  expect(parts(1000, "shares", ["0"], "0")).toBeNull();
});

test("knows an equal split again", () => {
  expect(isEqualSplit(1000, [{ cents: 333 }, { cents: 333 }])).toBe(true);
  expect(isEqualSplit(1000, [{ cents: 400 }])).toBe(false);
});
