import { today } from "@/shared/utils/date";
import { findBadBoxes, findProblems } from "./checks";
import { expect, test } from "./person";

test("money set aside for a goal is no longer free", async ({
  page,
  person,
  home,
}) => {
  void home;
  const { data: account } = await person.database
    .from("accounts")
    .insert({ name: "Banco", kind: "bank" })
    .select("id")
    .single()
    .throwOnError();
  await person.database
    .from("entries")
    .insert({
      kind: "income",
      cents: 100000,
      happened_on: today(),
      account_id: account.id,
    })
    .throwOnError();

  await page.reload();
  await page.getByRole("link", { name: "Objetivos" }).click();
  await expect(page.getByText("Ainda sem objetivos nem hábitos")).toBeVisible();
  await page
    .locator("[data-page-top]")
    .getByRole("button", { name: "Adicionar" })
    .click();
  const window = page.getByRole("dialog");
  await window.getByLabel("Nome").fill("Casa");
  await window.getByLabel("Valor a atingir", { exact: true }).fill("1000");
  await window.getByLabel("Data limite").fill("2099-12-31");
  await window.getByLabel("Área").selectOption("Finanças");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  await page.getByRole("link", { name: /^Casa/ }).click();
  await expect(
    page.getByText("Até 31 de dezembro de 2099, Finanças"),
  ).toBeVisible();

  await page.getByRole("button", { name: "Poupar" }).click();
  await window.getByLabel("Valor").fill("250");
  expect(await findProblems(page)).toEqual([]);
  await page.keyboard.press("Enter");
  await expect(window).toHaveCount(0);
  await expect(page.locator("dd").first()).toHaveText("250,00 €");
  await expect(page.getByText("25%")).toBeVisible();

  await page.getByRole("button", { name: "Retirar" }).click();
  await window.getByLabel("Valor").fill("300");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window.getByRole("alert")).toContainText(
    "superior ao que tens poupado",
  );
  await window.getByLabel("Valor").fill("50");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  await expect(page.locator("dd").first()).toHaveText("200,00 €");
  expect(await findProblems(page)).toEqual([]);
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  expect(await findBadBoxes(page, 44)).toEqual([]);

  // 1000 came in and 200 are set aside. The account still has it all.
  await page.goto("/finance");
  await expect(page.locator("dd").first()).toHaveText("800,00 €");
  await expect(page.getByRole("link", { name: /^Banco/ })).toContainText(
    "1 000,00 €",
  );

  await page.goto("/goals");
  await page.getByRole("link", { name: /^Casa/ }).click();
  await page.getByRole("button", { name: "Apagar" }).click();
  await window.getByRole("button", { name: "Apagar" }).click();
  await expect(page).toHaveURL("/goals");
  await expect(page.getByText("Ainda sem objetivos nem hábitos")).toBeVisible();
});
