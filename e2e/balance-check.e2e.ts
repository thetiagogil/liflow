import { findBadBoxes, findProblems } from "./checks";
import { expect, test } from "./person";

test.beforeEach(async ({ home, person }) => {
  void home;
  await person.database
    .from("accounts")
    .insert({ name: "Banco", kind: "bank", starting_cents: 63000 })
    .throwOnError();
});

test("finds what is missing, adds it, and saves the rest without detail", async ({
  page,
}) => {
  await page.goto("/finance/accounts");
  await page.getByRole("link", { name: /^Banco/ }).click();
  await page.getByRole("button", { name: "Confirmar saldo" }).click();
  const window = page.getByRole("dialog");
  const real = window.getByLabel("Quanto tem agora: Banco");
  await expect(real).toBeFocused();
  await page.keyboard.type("500");
  await expect(window.getByRole("status")).toContainText(
    "130,00 € por registar",
  );
  expect(await findProblems(page)).toEqual([]);

  // Enter opens the form, already filled in. It never saves by itself.
  await page.keyboard.press("Enter");
  await expect(window.getByLabel("Valor")).toHaveValue("130,00");
  await expect(window.getByLabel("Despesa")).toBeChecked();
  await window.getByLabel("Valor").fill("100");
  await window.getByLabel("Nota").fill("Sapatos");
  await window.getByRole("button", { name: "Guardar" }).click();

  await expect(real).toHaveValue("500,00");
  await expect(window.getByRole("status")).toContainText(
    "30,00 € por registar",
  );
  await window
    .getByRole("button", { name: "Guardar a diferença sem detalhe" })
    .click();
  await expect(window).toHaveCount(0);
  await expect(page.getByRole("main")).toContainText("500,00 €");
  await expect(page.getByText(/^Confirmado: /)).toBeVisible();

  await page.goto("/finance/entries");
  await expect(page.getByRole("link", { name: /^Sapatos/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Sem detalhe/ })).toContainText(
    "-30,00 €",
  );
});

test("a balance below zero can be right", async ({ page, person }) => {
  await person.database
    .from("accounts")
    .update({ starting_cents: -1250 })
    .eq("name", "Banco")
    .throwOnError();
  await page.goto("/finance/accounts");
  await page.getByRole("link", { name: /^Banco/ }).click();
  await page.getByRole("button", { name: "Confirmar saldo" }).click();
  const window = page.getByRole("dialog");
  await window.getByLabel(/^Quanto tem/).fill("-12,5");
  await expect(window.getByText("Bate certo.")).toBeVisible();
  await window.getByRole("button", { name: "Confirmar", exact: true }).click();
  await expect(page.getByText(/^Confirmado: /)).toBeVisible();
});

test("Início asks after 7 days, and opens the check", async ({
  page,
  person,
}) => {
  const { data } = await person.database
    .from("accounts")
    .select("id")
    .single()
    .throwOnError();
  const lastWeek = new Date(Date.now() - 9 * 86_400_000)
    .toISOString()
    .slice(0, 10);
  await person.database
    .from("balance_checks")
    .insert({ account_id: data.id, checked_on: lastWeek, real_cents: 63000 })
    .throwOnError();

  await page.goto("/");
  await expect(page.getByText("Faltam 2 registos hoje")).toBeVisible();
  await expect(page.getByText("Saldo: Banco")).toBeVisible();
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  expect(await findBadBoxes(page, 44)).toEqual([]);

  await page.getByRole("link", { name: "Confirmar" }).click();
  const window = page.getByRole("dialog");
  await window.getByLabel(/^Quanto tem/).fill("630");
  await window.getByRole("button", { name: "Confirmar", exact: true }).click();
  await expect(window).toHaveCount(0);
  await page.goto("/");
  await expect(page.getByText("Falta 1 registo hoje")).toBeVisible();
  await expect(page.getByText("Saldo: Banco")).toHaveCount(0);
});
