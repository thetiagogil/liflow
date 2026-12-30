import { expect, test } from "vitest";
import { readLine } from "./read-line";

const known = {
  people: [
    { id: "ana", name: "Ana" },
    { id: "ze", name: "Zé da Rua" },
  ],
  categories: [
    { id: "food", kind: "expense", name: "Restaurantes" },
    { id: "shop", kind: "expense", name: "Supermercado" },
    { id: "pay", kind: "income", name: "Ordenado" },
  ],
  past: [
    { note: "Jantar fora", kind: "expense", categoryId: "food" },
    { note: "Pão e café", kind: "expense", categoryId: "shop" },
    { note: "Café", kind: "expense", categoryId: "food" },
    { note: "Bilhetes com a Ana", kind: "expense", categoryId: "hidden" },
  ],
} satisfies Parameters<typeof readLine>[1];

const read = (line: string) => readLine(line, known);

test.each([
  ["18,60 jantar", 1860, "Jantar"],
  ["18.60 jantar", 1860, "Jantar"],
  ["18 jantar", 1800, "Jantar"],
  ["jantar 18,6", 1860, "Jantar"],
  ["jantar 18,60€ no centro", 1860, "Jantar no centro"],
  ["€ 5 café", 500, "Café"],
  ["18 euros de jantar", 1800, "Jantar"],
  ["1.250 renda", 125000, "Renda"],
  ["1.250,00 renda", 125000, "Renda"],
  ["1 250,00 renda", 125000, "Renda"],
  ["1 250 € renda", 125000, "Renda"],
  ["2 cafés 1,80", 180, "2 cafés"],
  ["3 bilhetes 20€", 2000, "3 bilhetes"],
  ["12,50", 1250, ""],
  ["renda: 300", 30000, "Renda"],
  ["iogurte 0% 2,10", 210, "Iogurte 0%"],
  ["pilhas AA2 4", 400, "Pilhas AA2"],
])("%j is %i cents for %j", (line, cents, note) => {
  expect(read(line)).toMatchObject({ cents, note });
});

test.each(["", "jantar", "0 jantar", "jantar com a Ana", "A4"])(
  "%j has no amount",
  (line) => {
    expect(read(line)).toBeNull();
  },
);

test.each([
  ["18,60 jantar com a Ana", ["ana"]],
  ["18,60 jantar com a ANA e o ze da rua", ["ana", "ze"]],
  ["18,60 jantar com o Rui", []],
  ["18,60 banana", []],
  ["18,60 jantar com o Zé", []],
])("%j has the people %j", (line, personIds) => {
  expect(read(line)?.personIds).toEqual(personIds);
});

test.each([
  ["18,60 jantar", "food", "expense"],
  ["1 cafe", "shop", "expense"],
  ["1000 ordenado", "pay", "income"],
  ["9 supermercado", "shop", "expense"],
  // A name isn't what was bought, and a hidden category isn't offered.
  ["9 livro com a Ana", null, "expense"],
  ["9 bilhetes", null, "expense"],
  ["9 coisa nova", null, "expense"],
])("%j goes to %j", (line, categoryId, kind) => {
  expect(read(line)).toMatchObject({ categoryId, kind });
});
