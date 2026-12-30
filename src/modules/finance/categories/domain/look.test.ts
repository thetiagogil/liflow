import { expect, test } from "vitest";
import { findLook } from "./look";

test("a category that everyone has gets its own picture", () => {
  expect(findLook("Supermercado").icon).toBe("cart");
  expect(findLook("Saúde").icon).toBe("heart");
});

test("a new category keeps its colour, and none is grey", () => {
  expect(findLook("Animais")).toEqual(findLook("Animais"));
  expect(findLook("Animais").colour).not.toBe("muted");
  expect(findLook(null).colour).toBe("muted");
});
