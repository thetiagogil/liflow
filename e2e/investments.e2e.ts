import { findBadBoxes, findProblems } from "./checks";
import { expect, test } from "./person";

test.beforeEach(({ home }) => home);

test("the value of an investment is apart from spent and received", async ({
  page,
  person,
}) => {
  await person.database
    .from("accounts")
    .insert({ name: "Fundo", kind: "investment", starting_cents: 50000 })
    .throwOnError();
  await page.goto("/finance/accounts");
  await page.getByRole("link", { name: /^Fundo/ }).click();
  await expect(
    page.getByRole("button", { name: "Confirmar saldo" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Atualizar valor" }).click();
  const window = page.getByRole("dialog");
  await expect(window.getByLabel("Quanto vale agora?")).toBeFocused();
  await page.keyboard.type("512,5");
  await expect(window.getByRole("status")).toHaveText("Ganho de 12,50 €");
  expect(await findProblems(page)).toEqual([]);
  await page.keyboard.press("Enter");
  await expect(window).toHaveCount(0);
  await expect(page.locator("dd")).toHaveText([
    "512,50 €",
    /^Atualizado: /,
    "500,00 €",
    "+12,50 €",
  ]);
  expect(await findProblems(page)).toEqual([]);
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  expect(await findBadBoxes(page, 44)).toEqual([]);

  await page.goto("/finance");
  await expect(page.locator("dd")).toHaveText(["0,00 €", "0,00 €"]);
  const investments = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "Investimentos" }) });
  await expect(investments.getByRole("listitem")).toHaveText([
    /512,50\s€$/,
    /\+12,50\s€$/,
  ]);

  // It can be corrected, but it stays a gain of its investment.
  await page.goto("/finance/entries");
  await page.getByRole("link", { name: /^Ganho/ }).click();
  await expect(page.getByRole("radio")).toHaveCount(0);
  await expect(page.getByLabel("Categoria")).toHaveCount(0);
  await page.getByLabel("Valor").fill("10");
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByRole("link", { name: /^Ganho/ })).toContainText(
    "+10,00 €",
  );
});
