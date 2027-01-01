import { expect, test } from "vitest";
import { showAmount, showMove } from "./amount";

const plain = (text: string) => text.replace(/\s/g, " ");

test("a goal shows its amounts in what it counts", () => {
  const books = { kind: "number", unit: "livros" } as const;
  const money = { kind: "money", unit: "" } as const;

  expect(plain(showAmount(books, 1200))).toBe("12 livros");
  expect(plain(showAmount({ ...books, unit: "km" }, 1250))).toBe("12,5 km");
  expect(plain(showMove(books, 200))).toBe("+2 livros");
  expect(plain(showMove(books, -100))).toBe("-1 livros");
  expect(plain(showAmount(money, 1860))).toBe("18,60 €");
  expect(plain(showMove(money, 1860))).toBe("+18,60 €");
});
