import { findBadBoxes, findProblems } from "./checks";
import { expect, test } from "./person";

test("one line fills in the form, and Enter saves it", async ({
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
  const { data: category } = await database
    .from("categories")
    .select("id")
    .eq("name", "Restaurantes")
    .single()
    .throwOnError();
  await database.from("people").insert({ name: "Ana" }).throwOnError();
  await database
    .from("entries")
    .insert({
      kind: "expense",
      cents: 100,
      happened_on: "2025-12-01",
      account_id: account.id,
      category_id: category.id,
      note: "Jantar de anos",
    })
    .throwOnError();

  await page.goto("/finance/entries");
  const add = page
    .getByRole("button", { name: "Adicionar", exact: true })
    .filter({ visible: true });
  await add.click();
  const window = page.getByRole("dialog");
  await expect(window.getByLabel("Escreve numa linha")).toBeFocused();
  await page.keyboard.type("jantar com a Ana");
  await expect(window.getByRole("status").first()).toContainText(
    "Falta o valor",
  );
  await page.keyboard.type(" 18,60");
  await expect(window.getByRole("status").first()).toHaveText(
    "Percebi: 18,60 €, Jantar com a Ana, Restaurantes",
  );
  expect(await findProblems(page)).toEqual([]);

  // Enter fills in the form without a split. A second Enter saves.
  await page.keyboard.press("Enter");
  await expect(window.getByLabel("Valor")).toHaveValue("18,60");
  await expect(window.getByLabel("Dividir com alguém")).not.toBeChecked();
  await expect(window.getByRole("button", { name: "Guardar" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(window).toHaveCount(0);
  const rows = page.getByRole("link", { name: /^Jantar com a Ana/ });
  await expect(rows).toContainText("Restaurantes, Banco");
  await expect(rows).toContainText("-18,60 €");

  // The split is only an offer.
  await add.click();
  await expect(window.getByLabel("Escreve numa linha")).toBeFocused();
  await page.keyboard.type("20 jantar com a Ana");
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  expect(
    await window.evaluate((box) => box.scrollWidth > box.clientWidth),
  ).toBe(false);
  await window.getByRole("button", { name: "Dividir com Ana" }).click();
  await expect(window.getByText("A tua parte: 10,00 €")).toBeVisible();
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  await expect(rows.first()).toContainText("-10,00 €");
  expect(await findBadBoxes(page, 44)).toEqual([]);
});
