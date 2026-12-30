import { expect, test } from "vitest";
import { sumBalances, type Account } from "./account";

const account: Account = {
  id: "1",
  name: "Carteira",
  kind: "cash",
  startingCents: 0,
  balanceCents: 0,
  isArchived: false,
  addedOn: "2026-12-01",
  checkedOn: null,
};

test("the total has every open account, also the ones below zero", () => {
  expect(
    sumBalances([
      { ...account, balanceCents: 1050 },
      { ...account, balanceCents: -300 },
      { ...account, balanceCents: 99999, isArchived: true },
    ]),
  ).toBe(750);
  expect(sumBalances([])).toBe(0);
});
