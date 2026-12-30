import { expect, test } from "vitest";
import { entriesHref, readFilters } from "./filters";

test("an address keeps its filters", () => {
  const filters = readFilters({
    words: " pão ",
    kind: "expense",
    from: "2026-12-01",
    category: "none",
  });

  expect(filters).toEqual({
    words: "pão",
    kind: "expense",
    from: "2026-12-01",
    category: "none",
  });
  const address = new URL(entriesHref(filters, 200), "http://localhost");
  expect(readFilters(Object.fromEntries(address.searchParams))).toEqual(
    filters,
  );
  expect(address.searchParams.get("show")).toBe("200");
});

test("what makes no sense in an address is left out", () => {
  expect(
    readFilters({
      words: ["a", "b"],
      account: "1",
      category: "food",
      kind: "",
      from: "2026-02-30",
      other: "x",
    }),
  ).toEqual({});
  expect(entriesHref({})).toBe("/finance/entries");
});
