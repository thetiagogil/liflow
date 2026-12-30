import { findBadBoxes, findProblems, tabTo } from "./checks";
import { expect, test } from "./person";

test.beforeEach(async ({ home, person }) => {
  void home;
  const { data } = await person.database
    .from("accounts")
    .insert([
      { name: "Banco", kind: "bank", starting_cents: 0 },
      { name: "Carteira", kind: "cash", starting_cents: 0 },
    ])
    .select("id")
    .throwOnError();
  const [bank, cash] = data.map(({ id }) => id);
  const row = { kind: "expense", cents: 100, account_id: bank! };
  await person.database
    .from("entries")
    .insert([
      { ...row, happened_on: "2025-12-30", note: "Almoço", cents: 980 },
      { ...row, happened_on: "2025-12-29", note: "Almoço", account_id: cash! },
      { ...row, happened_on: "2025-12-28", note: "Livro" },
    ])
    .throwOnError();
});

test("finds movements by words and filters, with their total", async ({
  page,
}) => {
  await page.goto("/finance/entries");
  await tabTo(page, "Filtros");
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  const words = page.getByRole("searchbox", { name: "Procurar" });
  await expect(words).toBeFocused();
  await page.keyboard.type("almoco");
  await page.keyboard.press("Enter");
  const status = page.getByRole("status");
  await expect(status).toContainText("2 movimentos");
  await expect(status).toContainText("Gasto: 10,80 €");
  await expect(page.getByRole("link", { name: /^Livro/ })).toHaveCount(0);

  await tabTo(page, "Filtros");
  await page.keyboard.press("Enter");
  const window = page.getByRole("dialog");
  expect(await findProblems(page)).toEqual([]);
  await window.getByLabel("Conta").selectOption("Carteira");
  await window.getByLabel("Até").fill("2025-12-29");
  await page.keyboard.press("Tab");
  await window.getByRole("button", { name: "Ver movimentos" }).press("Enter");
  await expect(status).toContainText("1 movimento");
  await expect(status).toContainText("Gasto: 1,00 €");
  await expect(page.getByRole("button", { name: "Filtros (2)" })).toBeVisible();
  // The search is in the address, so it survives a reload.
  await page.reload();
  await expect(words).toHaveValue("almoco");
  expect(await findProblems(page)).toEqual([]);
  expect(await findBadBoxes(page, 44)).toEqual([]);
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  expect(await findBadBoxes(page, 44)).toEqual([]);

  await words.fill("nada disto");
  await words.press("Enter");
  await expect(page.getByText("Nada encontrado")).toBeVisible();
  await page.getByRole("link", { name: "Limpar" }).click();
  await expect(words).toHaveValue("");
  await expect(page.getByRole("link", { name: /^Livro/ })).toBeVisible();
});

test("there is no limit to how far back one can go", async ({
  page,
  person,
}) => {
  const { data: account } = await person.database
    .from("accounts")
    .select("id")
    .eq("name", "Banco")
    .single()
    .throwOnError();
  const start = Date.parse("2022-01-01");
  await person.database
    .from("entries")
    .insert(
      Array.from({ length: 1200 }, (_, index) => ({
        kind: "expense",
        cents: 1,
        account_id: account.id,
        happened_on: new Date(start + index * 86_400_000)
          .toISOString()
          .slice(0, 10),
        note: index === 0 ? "O primeiro" : "",
      })),
    )
    .throwOnError();
  const first = page.getByRole("link", { name: /^O primeiro/ });

  await page.goto("/finance/entries?words=primeiro");
  await expect(first).toBeVisible();
  await page.goto("/finance/entries?to=2022-01-31");
  await expect(first).toBeVisible();
  await expect(page.getByRole("status")).toContainText("31 movimentos");

  await page.goto("/finance/entries?show=1150");
  await expect(first).toHaveCount(0);
  await page.getByRole("link", { name: "Ver mais dias" }).click();
  // More than a thousand rows take a while when other tests run beside it.
  await expect(first).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("link", { name: "Ver mais dias" })).toHaveCount(
    0,
  );
});
