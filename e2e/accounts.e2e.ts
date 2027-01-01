import { findBadBoxes, findProblems, tabTo } from "./checks";
import { expect, test } from "./person";
import { addDays, today } from "@/shared/utils/date";

test.beforeEach(({ home }) => home);

test("adds, renames and archives an account", async ({ page }) => {
  await page.goto("/finance");
  await page.getByRole("link", { name: "Ir para Contas" }).click();
  await expect(page.getByText("Ainda sem contas")).toBeVisible();

  await page.getByRole("button", { name: "Adicionar conta" }).click();
  const window = page.getByRole("dialog");
  await window.getByLabel("Nome").fill("Carteira");
  await window.getByLabel("Tipo").selectOption("Dinheiro");
  await window.getByLabel("Saldo inicial").fill("1250,5");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);

  await page.getByRole("link", { name: /^Carteira/ }).click();
  await expect(page.getByText("1 250,50 €").first()).toBeVisible();

  await page.getByRole("button", { name: "Editar conta" }).click();
  await expect(window.getByLabel("Saldo inicial")).toHaveValue("1250,50");
  await window.getByLabel("Nome").fill("Bolso");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByRole("heading", { name: "Bolso" })).toBeVisible();

  await page.goto("/finance");
  await expect(
    page.getByRole("heading", { name: "Contas 1 250,50 €" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /^Bolso/ })).toContainText(
    "1 250,50 €",
  );

  await page.goto("/finance/accounts");
  await page.getByRole("link", { name: /^Bolso/ }).click();
  await page.getByRole("button", { name: "Arquivar" }).click();
  await expect(page.getByRole("button", { name: "Reabrir" })).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("Ainda sem contas.")).toBeVisible();
});

test("a wrong amount is not saved, and nothing typed is lost", async ({
  page,
}) => {
  await page.goto("/finance/accounts");
  await page.getByRole("button", { name: "Adicionar conta" }).click();
  await page.getByLabel("Nome").fill("Banco novo");
  await page.getByLabel("Saldo inicial").fill("12,345");
  await page.getByRole("button", { name: "Guardar" }).click();

  await expect(page.getByRole("alert").getByText("18,60")).toBeVisible();
  await expect(page.getByLabel("Nome")).toHaveValue("Banco novo");
});

test("the account pages work with the keyboard and large text", async ({
  page,
  person,
}) => {
  await person.database
    .from("accounts")
    .insert([
      { name: "Conta à ordem", kind: "bank", starting_cents: 124050 },
      { name: "Poupança investida", kind: "investment", starting_cents: 50000 },
    ])
    .throwOnError();
  await page.goto("/finance/accounts");
  expect(await findProblems(page)).toEqual([]);

  await tabTo(page, "Adicionar conta");
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Nome")).toBeFocused();
  expect(await findProblems(page)).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await tabTo(page, "Conta à ordem");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Arquivar" })).toBeVisible();
  expect(await findProblems(page)).toEqual([]);

  for (const address of [page.url(), "/finance", "/finance/accounts"]) {
    await page.goto(address);
    expect(await findBadBoxes(page, 0)).toEqual([]);
    await page.addStyleTag({ content: "html { font-size: 200% }" });
    expect(await findBadBoxes(page, 0)).toEqual([]);
  }
});

test("a movement with a later date waits for its day", async ({
  page,
  person,
}) => {
  const { data: account } = await person.database
    .from("accounts")
    .insert({ name: "Banco", kind: "bank", starting_cents: 100000 })
    .select("id")
    .single()
    .throwOnError();
  await person.database
    .from("entries")
    .insert({
      kind: "expense",
      cents: 90000,
      happened_on: addDays(today(), 3),
      account_id: account.id,
      note: "Férias",
    })
    .throwOnError();

  const main = page.getByRole("main");
  await page.goto("/finance/accounts");
  await expect(main).toContainText("1 000,00 €");
  await page.goto(`/finance/accounts/${account.id}`);
  await expect(main).toContainText("1 000,00 €");
  await expect(main).toContainText("ainda fora do saldo");
  await page.goto("/finance/entries");
  await expect(main).toContainText("ainda fora do saldo");
});
