import { expect, test } from "vitest";
import type { Entry } from "./entry";
import { writeCsv } from "./csv";

const entry: Entry = {
  id: "1",
  kind: "expense",
  cents: 123456,
  ownCents: 61728,
  day: "2026-12-30",
  accountId: "1",
  accountName: "Carteira",
  toAccountId: null,
  toAccountName: null,
  categoryId: null,
  categoryName: "Saúde",
  personId: null,
  personName: null,
  tripId: null,
  splits: [],
  note: 'Dentista; "urgente"',
};

// Only the names of the texts, which is enough here.
const t = ((name: string) => name) as unknown as Parameters<typeof writeCsv>[1];

test("movements become lines that Excel reads", () => {
  const [head, line, end] = writeCsv([entry], t).split("\r\n");

  expect(head?.startsWith("\uFEFFday;kind;amount;")).toBe(true);
  expect(line).toBe(
    '2026-12-30;kinds.expense;1234,56;617,28;Carteira;;Saúde;;"Dentista; ""urgente"""',
  );
  expect(end).toBe("");
});

test("a note never runs as a formula", () => {
  expect(writeCsv([{ ...entry, note: "=1+1" }], t)).toContain(";'=1+1\r\n");
});
