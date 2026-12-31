import { findBadBoxes, findProblems } from "./checks";
import { expect, test } from "./person";
import { addDays, today } from "@/shared/utils/date";

test.beforeEach(async ({ home, person }) => {
  void home;
  await person.database
    .from("accounts")
    .insert({ name: "Banco", kind: "bank", starting_cents: 10000 })
    .throwOnError();
});

test("a payment is confirmed on its day, and only once", async ({ page }) => {
  await page.goto("/finance/plan");
  await expect(
    page.getByText("Ainda sem movimentos recorrentes"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Adicionar pagamento" }).click();
  const window = page.getByRole("dialog");
  await window.getByLabel("Nome").fill("Ginásio");
  await window.getByLabel("Valor").fill("29,90");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  await expect(page.locator("dd")).toHaveText(["29,90 €", "358,80 €"]);
  expect(await findProblems(page)).toEqual([]);

  // Two tabs with the same question.
  const other = await page.context().newPage();
  for (const tab of [page, other]) {
    await tab.goto("/");
    await expect(tab.getByText("Ginásio, 29,90 €")).toBeVisible();
    await expect(tab.getByText("Já saiu da conta?")).toBeVisible();
    await tab.getByRole("link", { name: "Confirmar" }).click();
    await expect(tab.getByRole("dialog")).toBeVisible();
  }
  await window.getByLabel("Valor").fill("31");
  await window.getByRole("button", { name: "Confirmar" }).click();
  await expect(window).toHaveCount(0);
  await expect(page).toHaveURL("/finance/plan");
  await expect(page.getByText("Por confirmar")).toHaveCount(0);

  const late = other.getByRole("dialog");
  await late.getByRole("button", { name: "Confirmar" }).click();
  await expect(late.getByRole("alert")).toContainText("já foi confirmado");

  await page.goto("/finance/entries");
  await expect(page.getByRole("link", { name: /^Ginásio/ })).toHaveCount(1);
  await expect(page.getByRole("link", { name: /^Ginásio/ })).toContainText(
    "-31,00 €",
  );
  await page.goto("/");
  await expect(page.getByText("Tudo registado")).toBeVisible();
  await expect(page.getByRole("link", { name: "Confirmar" })).toHaveCount(0);
});

test("skipping saves nothing, and the next days show on Início", async ({
  page,
  person,
}, { project }) => {
  const { data: account } = await person.database
    .from("accounts")
    .select("id")
    .single()
    .throwOnError();
  const repeat = (name: string, days: number, isSubscription: boolean) => ({
    name,
    kind: "expense",
    is_subscription: isSubscription,
    cents: 1000,
    account_id: account.id,
    every: "month",
    starts_on: addDays(today(), days),
    next_on: addDays(today(), days),
  });
  await person.database
    .from("repeats")
    .insert([
      repeat("Renda", 0, false),
      repeat("Internet", 7, false),
      repeat("Seguro", 8, false),
      repeat("Música", 14, true),
      repeat("Filmes", 15, true),
    ])
    .throwOnError();

  await page.goto("/");
  const next = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "A seguir" }) });
  if (project.name === "phone") {
    await expect(next.getByRole("listitem")).toHaveCount(2);
    await expect(next.getByText("Renova")).toBeVisible();
  } else {
    // Two weeks from today, with everything the calendar has in them.
    await expect(next.getByRole("listitem")).toHaveCount(14);
    await expect(next.getByRole("link")).toHaveText([
      /^Renda/,
      /^Internet/,
      /^Seguro/,
    ]);
  }

  await page.getByRole("button", { name: /^Renda, 10,00 €/ }).click();
  await page.getByRole("button", { name: "Ignorar desta vez" }).click();
  await expect(page.getByText("Renda, 10,00 €")).toHaveCount(0);
  await page.goto("/finance/entries");
  await expect(page.getByText("Ainda sem movimentos")).toBeVisible();

  await page.goto("/finance/plan");
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  expect(await findBadBoxes(page, 44)).toEqual([]);
  await page.getByRole("button", { name: /^Renda/ }).click();
  const window = page.getByRole("dialog");
  await window.getByRole("button", { name: "Apagar" }).click();
  await page
    .getByRole("dialog", { name: "Apagar do plano?" })
    .getByRole("button", { name: "Apagar" })
    .click();
  await expect(page.getByRole("button", { name: /^Renda/ })).toHaveCount(0);
});
