import { expect, test } from "vitest";
import { compareWithLimits } from "./limits";

test("each category has its limit, also when nothing was spent", () => {
  expect(
    compareWithLimits(
      [
        { id: "food", name: "Restaurantes", cents: 3000, before: null },
        { id: null, name: null, cents: 500, before: null },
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
    {
      id: "food",
      name: "Restaurantes",
      cents: 3000,
      before: null,
      limitCents: 2500,
    },
    { id: null, name: null, cents: 500, before: null, limitCents: null },
    { id: "home", name: "Casa", cents: 0, before: null, limitCents: 9000 },
  ]);
});
