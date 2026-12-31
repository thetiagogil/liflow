import { expect, test } from "vitest";
import { drawLine } from "./line";

test("a line goes through its points, and is flat where it turns", () => {
  expect(
    drawLine([
      [0, 9],
      [3, 0],
      [6, 9],
    ]),
  ).toBe("M0,9 C1,9 2,0 3,0 C4,0 5,9 6,9");
});

test("a straight line stays straight in the middle", () => {
  expect(
    drawLine([
      [0, 0],
      [3, 3],
      [6, 6],
    ]),
  ).toBe("M0,0 C1,0 2,2 3,3 C4,4 5,6 6,6");
  expect(drawLine([[4, 5]])).toBe("M4,5");
});
