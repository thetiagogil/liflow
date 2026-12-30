import { expect, test } from "vitest";
import { compareWithLimits } from "./limits";

test("each category has its limit, also when nothing was spent", () => {
  expect(
    compareWithLimits(
      [
        { id: "food", name: "Restaurantes", cents: 3000 },
        { id: null, name: null, cents: 500 },
      ],
      [
        { categoryId: "food", cents: 2500 },
        { categoryId: "home", cents: 9000 },
      ],
      [
        { id: "food", name: "Restaurantes" },
        { id: "home", name: "Casa" },
        { id: "fun", name: "Lazer" },
      ],
    ),
  ).toEqual([
    { id: "food", name: "Restaurantes", cents: 3000, limitCents: 2500 },
    { id: null, name: null, cents: 500, limitCents: null },
    { id: "home", name: "Casa", cents: 0, limitCents: 9000 },
  ]);
});
