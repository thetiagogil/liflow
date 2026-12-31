import type { Page } from "@playwright/test";
import { findBadBoxes, findProblems } from "./checks";
import { expect, test } from "./person";

test.beforeEach(async ({ home, person }) => {
  void home;
  await person.database
    .from("accounts")
    .insert({ name: "Banco", kind: "bank", starting_cents: 10000 })
    .throwOnError();
});

async function openAdd(page: Page, address: string) {
  await page.goto(address);
  await page
    .getByRole("button", { name: "Adicionar", exact: true })
    .filter({ visible: true })
    .click();

  return page.getByRole("dialog");
}

test("splits an expense with a new person, who then pays back", async ({
  page,
}) => {
  const window = await openAdd(page, "/finance/entries");
  await window.getByLabel("Valor").fill("10,01");
  await window.getByLabel("Dividir com alguém").check();
  await window.getByLabel("Nome").fill("Rui");
  await page.keyboard.press("Enter");
  await expect(window.getByLabel("Rui")).toBeChecked();
  await expect(window.getByText("A tua parte: 5,01 €")).toBeVisible();
  await expect(window.getByText("Rui: 5,00 €")).toBeVisible();
  expect(await findProblems(page)).toEqual([]);
  await window.getByLabel("Nota").fill("Jantar");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);

  const row = page.getByRole("link", { name: /^Jantar/ });
  await expect(row).toContainText("-5,01 €");
  await expect(row).toContainText("a tua parte de 10,01 €");

  await page.goto("/finance");
  await expect(page.locator("dd").first()).toHaveText("5,01 €");
  await expect(page.getByRole("link", { name: /^Banco/ })).toContainText(
    "89,99 €",
  );
  await expect(page.getByText("deve-te")).toBeVisible();
  await page.getByRole("button", { name: "Acertar" }).click();
  await expect(page.getByRole("dialog")).toContainText("Rui pagou-te");
  await expect(window.getByLabel("Valor")).toHaveValue("5,00");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("Sem dívidas por acertar.")).toBeVisible();
  await expect(page.locator("dd").nth(1)).toHaveText("0,00 €");
  await expect(page.getByRole("link", { name: /^Banco/ })).toContainText(
    "94,99 €",
  );
});

test("when someone else paid, only your share counts", async ({
  page,
  person,
}) => {
  await person.database.from("people").insert({ name: "Rui" }).throwOnError();
  const window = await openAdd(page, "/finance/entries");
  await window.getByLabel("Valor").fill("30");
  await window.getByLabel("Dividir com alguém").check();
  await window.getByLabel("Rui").check();
  await window.getByLabel("Quem pagou").selectOption("Rui");
  await expect(window.getByLabel("Conta")).toHaveCount(0);
  await window.getByLabel("Como dividir").selectOption("Percentagens");
  await window.getByLabel("Rui").last().fill("120");
  await expect(window.getByRole("status")).toContainText(
    "não corresponde ao valor",
  );
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window.getByRole("alert")).toContainText("Verifica a divisão");
  await window.getByLabel("Rui").last().fill("60");
  await expect(window.getByText("A tua parte: 12,00 €")).toBeVisible();
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  expect(
    await window.evaluate((box) => box.scrollWidth > box.clientWidth),
  ).toBe(false);
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);

  const row = page.getByRole("link", { name: /^Despesa/ });
  await expect(row).toContainText("Rui pagou, a tua parte de 30,00 €");

  // Opening it again shows the same split, and saving changes nothing.
  await row.click();
  await expect(page.getByLabel("Quem pagou")).toHaveValue(/.+/);
  await expect(page.getByLabel("Como dividir")).toHaveValue("exact");
  await expect(page.getByText("A tua parte: 12,00 €")).toBeVisible();
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(row).toContainText("-12,00 €");

  await page.goto("/finance");
  await expect(page.getByRole("link", { name: /^Banco/ })).toContainText(
    "100,00 €",
  );
  await expect(page.getByText("a quem deves")).toBeVisible();
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  expect(await findBadBoxes(page, 44)).toEqual([]);
});

test("renames and hides a person", async ({ page, person }) => {
  await person.database.from("people").insert({ name: "Rui" }).throwOnError();
  await page.goto("/finance");
  await page.getByRole("link", { name: "Dívidas" }).click();
  await page.getByRole("button", { name: "Rui" }).click();
  const window = page.getByRole("dialog");
  await window.getByLabel("Nome").fill("Vizinho");
  await window.getByLabel("Ocultar").check();
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(
    page.getByRole("button", { name: /Vizinho.*Oculta/ }),
  ).toBeVisible();

  await openAdd(page, "/finance");
  await window.getByLabel("Dividir com alguém").check();
  await expect(window.getByLabel("Vizinho")).toHaveCount(0);
});
