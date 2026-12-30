import { expect, test } from "vitest";
import { centsToText, parseCents, showCents, showChange } from "./money";

test.each([
  ["18,60", 1860],
  ["18,6", 1860],
  ["18,", 1800],
  ["18", 1800],
  ["18.60", 1860],
  ["0,05", 5],
  [",50", 50],
  ["0", 0],
  ["1250", 125000],
  ["1.250", 125000],
  ["1.250,00", 125000],
  ["1 250,00 €", 125000],
  ["1\u00a0250,00\u00a0€", 125000],
  // Decimals would give 114.99999999999999 and 113.99999999999999 here.
  ["-5", -500],
  ["-0,05 €", -5],
  ["1,15", 115],
  ["1,14", 114],
])("reads %j as %i cents", (text, cents) => {
  expect(parseCents(text)).toBe(cents);
});

test.each([
  "",
  ",",
  "abc",
  "18,605",
  "18.6050",
  "0.125",
  "1.25,00",
  "1,250.00",
  "5-",
  "--5",
  "18,60 dinner",
  "99999999999999999999",
])("does not read %j as an amount", (text) => {
  expect(parseCents(text)).toBeNull();
});

test.each([
  [1860, "18,60"],
  [5, "0,05"],
  [0, "0,00"],
  [125000, "1250,00"],
  [-5, "-0,05"],
  [-1860, "-18,60"],
])("writes %i cents as %j, and reads it back", (cents, text) => {
  expect(centsToText(cents)).toBe(text);
  expect(parseCents(text)).toBe(cents);
});

test.each([
  [0, "0,00 €"],
  [5, "0,05 €"],
  [1860, "18,60 €"],
  [-1860, "-18,60 €"],
  [124050, "1 240,50 €"],
])("shows %i cents as %j", (cents, text) => {
  expect(showCents(cents).replace(/\u00a0/g, " ")).toBe(text);
});

test("a change says which way the money went", () => {
  const texts = [2500, -980, 0].map((cents) =>
    showChange(cents).replace(/\u00a0/g, " "),
  );

  expect(texts).toEqual(["+25,00 €", "-9,80 €", "0,00 €"]);
});
