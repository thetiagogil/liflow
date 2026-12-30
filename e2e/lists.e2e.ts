import type { Page } from "@playwright/test";
import { findBadBoxes, findProblems } from "./checks";
import { expect, test } from "./person";

test.beforeEach(({ home }) => home);

async function addList(page: Page, name?: string) {
  await page.goto("/finance/lists");
  await page.getByRole("button", { name: "Nova lista" }).click();
  const window = page.getByRole("dialog");
  if (name) await window.getByLabel("Nome").fill(name);
  else await window.getByText("Presentes", { exact: true }).click();
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  await page.getByRole("main").getByRole("listitem").getByRole("link").click();

  return window;
}

test("a gift that is bought is in Movimentos once", async ({
  page,
  person,
}) => {
  const { database } = person;
  const { data: account } = await database
    .from("accounts")
    .insert({ name: "Banco", kind: "bank", starting_cents: 10000 })
    .select("id")
    .single()
    .throwOnError();
  await database
    .from("entries")
    .insert({
      kind: "expense",
      cents: 1250,
      happened_on: "2026-12-01",
      account_id: account.id,
      note: "Cachecol azul",
    })
    .throwOnError();

  const window = await addList(page);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Presentes de 20",
  );

  for (const [name, planned] of [
    ["Livro", "20"],
    ["Cachecol", "15"],
  ] as const) {
    await page.getByRole("button", { name: "Juntar presente" }).click();
    await window.getByLabel("O quê").fill(name);
    if (name === "Livro") {
      await window.getByLabel("Nome").fill("Rui");
      await page.keyboard.press("Enter");
    }
    await window.getByLabel("Para quem").selectOption("Rui");
    await window.getByLabel("Custo previsto").fill(planned);
    await window.getByRole("button", { name: "Guardar" }).click();
    await expect(window).toHaveCount(0);
  }
  await expect(page.locator("dd")).toHaveText(["35,00 €", "0,00 €"]);

  // A new expense, written from the gift.
  await page.getByLabel("Livro, comprado").click();
  await expect(window.getByLabel("Valor")).toHaveValue("20,00");
  await expect(window.getByLabel("Nota")).toHaveValue("Livro");
  expect(await findProblems(page)).toEqual([]);
  await window.getByLabel("Valor").fill("18,90");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  await expect(page.getByLabel("Livro, comprado")).toBeChecked();
  await expect(page.getByRole("button", { name: /^Livro/ })).toContainText(
    "previsto 20,00 €",
  );

  // An expense that was already there.
  await page.getByLabel("Cachecol, comprado").click();
  await window.getByText("Já registada").click();
  await expect(window.getByLabel("Qual foi o movimento").locator("option"))
    // The one of the book is taken.
    .toHaveCount(1);
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(page.locator("dd")).toHaveText(["35,00 €", "31,40 €"]);

  await page.goto("/finance/entries");
  await expect(page.getByRole("link", { name: /^Livro/ })).toHaveCount(1);
  await expect(page.getByRole("link", { name: /^Cachecol/ })).toHaveCount(1);
  await page.goto("/finance");
  await expect(page.getByRole("link", { name: /^Banco/ })).toContainText(
    "68,60 €",
  );
});

test("a list for the house is ticked, changed and deleted", async ({
  page,
}) => {
  const window = await addList(page, "Casa nova");
  await page.getByRole("button", { name: "Juntar à lista" }).click();
  await window.getByLabel("O quê").fill("Tapete");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);

  const tick = page.getByLabel("Tapete, feito");
  await tick.focus();
  const saved = page.waitForResponse(
    (response) => response.request().method() === "POST",
  );
  await page.keyboard.press("Space");
  await expect(tick).toBeChecked();
  await (await saved).finished();
  await page.reload();
  await expect(tick).toBeChecked();

  await page.getByRole("button", { name: /^Tapete/ }).click();
  await window.getByLabel("Quanto custou").fill("39,9");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(page.locator("dd").last()).toHaveText("39,90 €");
  expect(await findProblems(page)).toEqual([]);

  await page.addStyleTag({ content: "html { font-size: 200% }" });
  expect(await findBadBoxes(page, 44)).toEqual([]);

  await page.getByRole("button", { name: /^Tapete/ }).click();
  await window.getByRole("button", { name: "Apagar" }).click();
  await page
    .getByRole("dialog", { name: "Apagar da lista?" })
    .getByRole("button", { name: "Apagar" })
    .click();
  await expect(page.getByText("A lista está vazia")).toBeVisible();

  await page.getByRole("button", { name: "Apagar" }).click();
  await window.getByRole("button", { name: "Apagar" }).click();
  await expect(page).toHaveURL("/finance/lists");
  await expect(page.getByText("Ainda sem listas")).toBeVisible();
});
