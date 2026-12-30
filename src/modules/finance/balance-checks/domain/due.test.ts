import { expect, test } from "vitest";
import type { Account } from "../../accounts/domain/account";
import { isCheckDue } from "./due";

const account: Account = {
  id: "1",
  name: "Banco",
  kind: "bank",
  startingCents: 0,
  balanceCents: 0,
  isArchived: false,
  addedOn: "2026-11-01",
  checkedOn: "2026-12-23",
};

test.each([
  ["7 days after the last check", account, "2026-12-30", false],
  ["8 days after", account, "2026-12-31", true],
  ["never checked", { ...account, checkedOn: null }, "2026-12-24", true],
  [
    "added today",
    { ...account, checkedOn: null, addedOn: "2026-12-24" },
    "2026-12-24",
    false,
  ],
  ["archived", { ...account, isArchived: true }, "2027-02-01", false],
  ["investment", { ...account, kind: "investment" }, "2027-02-01", false],
] as const)("%s", (_name, one, day, isDue) => {
  expect(isCheckDue(one, day)).toBe(isDue);
});
