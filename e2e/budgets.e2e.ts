import { addDays, monthEnd, showShortDay, today } from "@/shared/utils/date";
import { findBadBoxes, findProblems } from "./checks";
import { expect, test } from "./person";

test("limits and what is left to spend follow the month", async ({
  page,
  person,
  home,
}) => {
  void home;
  const { database } = person;
  const { data: account } = await database
    .from("accounts")
    .insert({ name: "Banco", kind: "bank" })
    .select("id")
    .single()
    .throwOnError();
  const { data: food } = await database
    .from("categories")
    .select("id")
    .eq("name", "Restaurantes")
    .single()
    .throwOnError();

  await page.goto("/finance/plan");
  await page.getByRole("button", { name: "Adicionar limite" }).click();
  const window = page.getByRole("dialog");
  await window.getByLabel("Categoria").selectOption("Restaurantes");
  await window.getByLabel("Limite por mês").fill("50");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(
    page.getByRole("button", { name: /^Restaurantes/ }),
  ).toContainText("50,00 €");
  expect(await findProblems(page)).toEqual([]);

  // Nothing came in yet, so there is no amount to divide.
  await page.goto("/finance");
  const main = page.getByRole("main");
  await expect(main).toContainText("de 50,00 €, sobram 50,00 €");
  await expect(page.getByText("Livre este mês")).toHaveCount(0);

  const day = today();
  const entry = {
    kind: "expense",
    cents: 6000,
    happened_on: day,
    account_id: account.id,
    category_id: food.id as string | null,
  };
  const repeat = {
    kind: "expense",
    name: "Renda",
    cents: 10000,
    account_id: account.id,
    every: "year",
    starts_on: monthEnd(day),
    next_on: monthEnd(day),
  };
  const nextMonth = addDays(monthEnd(day), 1);
  await database
    .from("entries")
    .insert([
      entry,
      { ...entry, kind: "income", cents: 100000, category_id: null },
    ])
    .throwOnError();
  await database
    .from("repeats")
    .insert([
      repeat,
      { ...repeat, name: "Seguro", starts_on: nextMonth, next_on: nextMonth },
      { ...repeat, name: "Ordenado", kind: "income" },
    ])
    .throwOnError();

  await page.reload();
  // 1000 in, 60 spent and 100 still to pay.
  await expect(page.locator("dd").first()).toHaveText("840,00 €");
  await expect(main).toContainText(
    `Por dia, até ${showShortDay(monthEnd(day))}`,
  );
  await expect(main).toContainText("de 50,00 €, 10,00 € a mais");
  expect(await findProblems(page)).toEqual([]);
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  expect(await findBadBoxes(page, 44)).toEqual([]);

  await page.goto("/");
  await expect(main).toContainText("840,00 €");
  await expect(main).toContainText("livre este mês");

  await page.goto("/finance/plan");
  await page.getByRole("button", { name: /^Restaurantes/ }).click();
  await window.getByLabel("Limite por mês").fill("80");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(
    page.getByRole("button", { name: /^Restaurantes/ }),
  ).toContainText("80,00 €");
  await page.getByRole("button", { name: /^Restaurantes/ }).click();
  await window.getByRole("button", { name: "Apagar" }).click();
  await page
    .getByRole("dialog", { name: "Apagar o limite?" })
    .getByRole("button", { name: "Apagar" })
    .click();
  await expect(page.getByRole("button", { name: /^Restaurantes/ })).toHaveCount(
    0,
  );
});
