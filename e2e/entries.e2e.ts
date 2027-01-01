import type { Page } from "@playwright/test";
import { findBadBoxes, findProblems, tabTo } from "./checks";
import { expect, test } from "./person";

test.beforeEach(({ home }) => home);

/** The button of the menu that is on screen, on a phone or a computer. */
function addButton(page: Page) {
  return page
    .getByRole("button", { name: "Adicionar", exact: true })
    .filter({ visible: true });
}

test("without an account, adding says to add one first", async ({ page }) => {
  await addButton(page).click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "Ir para Contas" })
    .click();
  await expect(page).toHaveURL("/finance/accounts");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("adds, changes and deletes an expense, and every total follows", async ({
  page,
  person,
}) => {
  await person.database
    .from("accounts")
    .insert({ name: "Banco", kind: "bank", starting_cents: 10000 })
    .throwOnError();
  await page.goto("/");
  await expect(page.getByText("Despesas de hoje")).toBeVisible();

  await page.getByRole("button", { name: "Registar" }).click();
  const window = page.getByRole("dialog");
  await window.getByLabel("Valor").fill("18,6");
  await window.getByLabel("Categoria").selectOption("Restaurantes");
  await window.getByLabel("Nota").fill("Almoço");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);

  await expect(page.getByText("Despesas de hoje")).toHaveCount(0);
  await expect(page.getByText("Registado hoje")).toBeVisible();
  await expect(page.getByText("Almoço -18,60 €")).toBeVisible();
  await expect(page.getByText("18,60 €", { exact: true })).toBeVisible();

  await page.goto("/finance/entries");
  const entry = page.getByRole("link", { name: /^Almoço/ });
  await expect(entry).toContainText("Restaurantes");
  await expect(entry).toContainText("Banco");
  await entry.click();
  await expect(page.getByLabel("Valor")).toHaveValue("18,60");
  await page.getByLabel("Valor").fill("20");
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page).toHaveURL("/finance/entries");
  await expect(page.getByRole("link", { name: /-20,00 €/ })).toBeVisible();

  await page.goto("/finance");
  await expect(page.getByRole("link", { name: /^Banco/ })).toContainText(
    "80,00 €",
  );

  await page.goto("/finance/entries");
  await page.getByRole("link", { name: /^Almoço/ }).click();
  await page.getByRole("button", { name: "Apagar" }).click();
  await expect(window).toContainText("Não é possível anular");
  await window.getByRole("button", { name: "Apagar" }).click();
  await expect(page).toHaveURL("/finance/entries");
  await expect(page.getByText("Ainda sem movimentos")).toBeVisible();
  await page.goto("/finance/accounts");
  await expect(page.getByRole("link", { name: /^Banco/ })).toBeVisible();
  await expect(page.getByText("100,00 €").first()).toBeVisible();
});

test("an income offers its own categories, and the day still asks", async ({
  page,
  person,
}) => {
  await person.database
    .from("accounts")
    .insert({ name: "Banco", kind: "bank" })
    .throwOnError();
  await page.goto("/");
  await addButton(page).click();
  const window = page.getByRole("dialog");
  await window.getByLabel("Valor").fill("0");
  await window.getByText("Receita", { exact: true }).click();
  await window.getByLabel("Categoria").selectOption("Ordenado");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window.getByRole("alert")).toContainText("acima de zero");

  await window.getByLabel("Valor").fill("1000");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("+1 000,00 €")).toBeVisible();
  await expect(page.getByText("Despesas de hoje")).toBeVisible();
});

test("a day with nothing spent is kept", async ({ page, person }) => {
  await person.database
    .from("accounts")
    .insert({ name: "Banco", kind: "bank" })
    .throwOnError();
  await page.goto("/");
  await page.getByRole("button", { name: /^Despesas de hoje/ }).click();
  await page.getByRole("button", { name: "Sem despesas hoje" }).click();
  await expect(page.getByText("Sem despesas hoje")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Sem despesas hoje")).toBeVisible();
  await expect(page.getByText("Despesas de hoje")).toHaveCount(0);
});

test("adds, renames and hides a category", async ({ page, person }) => {
  await person.database
    .from("accounts")
    .insert({ name: "Banco", kind: "bank" })
    .throwOnError();
  await page.goto("/finance/entries");
  await page.getByRole("link", { name: "Categorias" }).click();
  await page.getByRole("button", { name: "Adicionar categoria" }).click();
  const window = page.getByRole("dialog");
  await window.getByLabel("Nome").fill("Lazer");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window.getByRole("alert")).toContainText("Já existe");
  await window.getByLabel("Nome").fill("Animais");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);

  await page.getByRole("button", { name: "Animais" }).click();
  await window.getByLabel("Nome").fill("Gato");
  await window.getByLabel("Ocultar").check();
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(
    page.getByRole("button", { name: /Gato.*Oculta/ }),
  ).toBeVisible();

  await addButton(page).click();
  const choices = window.getByLabel("Categoria").getByRole("option");
  await expect(choices.filter({ hasText: "Lazer" })).toHaveCount(1);
  await expect(choices.filter({ hasText: "Gato" })).toHaveCount(0);
});

test("adding works with the keyboard, large text and a screen reader", async ({
  page,
  person,
}) => {
  const { data } = await person.database
    .from("accounts")
    .insert({ name: "Conta à ordem", kind: "bank" })
    .select("id")
    .single()
    .throwOnError();
  await person.database
    .from("entries")
    .insert({
      kind: "expense",
      cents: 124050,
      happened_on: "2026-01-05",
      account_id: data!.id,
      note: "Compra grande",
    })
    .throwOnError();

  await page.goto("/finance/entries");
  await tabTo(page, "Adicionar");
  await page.keyboard.press("Enter");
  const window = page.getByRole("dialog");
  await expect(window.getByLabel("Registo rápido")).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("ArrowRight");
  await expect(window.getByLabel("Receita")).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(window.getByLabel("Valor")).toBeFocused();
  expect(await findProblems(page)).toEqual([]);
  await page.keyboard.type("5");
  await page.keyboard.press("Enter");
  await expect(window).toHaveCount(0);
  await expect(page.getByRole("link", { name: /\+5,00 €/ })).toBeVisible();

  await page.getByRole("link", { name: /^Compra grande/ }).click();
  await expect(page.getByRole("button", { name: "Apagar" })).toBeVisible();
  expect(await findProblems(page)).toEqual([]);
  for (const address of [page.url(), "/", "/finance", "/finance/entries"]) {
    await page.goto(address);
    await page.addStyleTag({ content: "html { font-size: 200% }" });
    expect(await findBadBoxes(page, 0)).toEqual([]);
  }
  await addButton(page).click();
  await expect(window).toBeVisible();
  const isWide = await window.evaluate(
    (box) => box.scrollWidth > box.clientWidth,
  );
  expect(isWide).toBe(false);
});
