import { findBadBoxes, findProblems } from "./checks";
import { expect, test } from "./person";

test.beforeEach(({ home }) => home);

test("a transfer moves money and is neither spent nor received", async ({
  page,
  person,
}) => {
  await person.database
    .from("accounts")
    .insert([
      { name: "Banco", kind: "bank", starting_cents: 10000 },
      { name: "Carteira", kind: "cash", starting_cents: 0 },
    ])
    .throwOnError();
  await page.goto("/finance/entries");
  await page
    .getByRole("button", { name: "Adicionar", exact: true })
    .filter({ visible: true })
    .click();

  const window = page.getByRole("dialog");
  await window.getByLabel("Valor").fill("40");
  await window.getByText("Transferência").click();
  await expect(window.getByLabel("Categoria")).toHaveCount(0);
  // Whichever way they start, the two accounts are never the same.
  await window.getByLabel("De", { exact: true }).selectOption("Carteira");
  await expect(window.getByLabel("Para")).toHaveText("Banco");
  await window.getByLabel("De", { exact: true }).selectOption("Banco");
  await expect(window.getByLabel("Para")).toHaveText("Carteira");
  expect(await findProblems(page)).toEqual([]);
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);

  const row = page.getByRole("link", { name: /^Transferência/ });
  await expect(row).toContainText("Banco para Carteira");
  await expect(row).toContainText("40,00 €");

  await page.goto("/finance");
  await expect(page.getByRole("link", { name: /^Banco/ })).toContainText(
    "60,00 €",
  );
  await expect(page.getByRole("link", { name: /^Carteira/ })).toContainText(
    "40,00 €",
  );
  await expect(page.locator("dd")).toHaveText(["0,00 €", "0,00 €"]);

  await page.goto("/");
  await expect(page.getByText("As despesas de hoje")).toBeVisible();
  await expect(
    page.getByText("Banco para Carteira").filter({ visible: true }),
  ).toBeVisible();

  await page.goto("/finance/entries");
  await row.click();
  await expect(page.getByLabel("Para")).toHaveValue(/.+/);
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  expect(await findBadBoxes(page, 0)).toEqual([]);
});

test("with one account, there is nothing to transfer", async ({
  page,
  person,
}) => {
  await person.database
    .from("accounts")
    .insert({ name: "Banco", kind: "bank" })
    .throwOnError();
  await page.goto("/");
  await page.getByRole("button", { name: "Registar" }).click();
  const window = page.getByRole("dialog");
  await expect(window.getByRole("radio", { name: "Despesa" })).toBeVisible();
  await expect(
    window.getByRole("radio", { name: "Transferência" }),
  ).toHaveCount(0);
});
