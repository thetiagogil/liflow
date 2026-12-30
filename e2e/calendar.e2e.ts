import { findBadBoxes, findProblems, tabTo } from "./checks";
import { expect, test } from "./person";

test("the calendar shows what every page has a date for", async ({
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
  await database
    .from("repeats")
    .insert({
      kind: "expense",
      name: "Renda",
      cents: 50000,
      account_id: account.id,
      every: "month",
      starts_on: "2098-12-31",
      next_on: "2098-12-31",
    })
    .throwOnError();
  await database
    .from("lists")
    .insert([
      {
        kind: "trip",
        name: "Praia",
        happens_on: "2099-01-30",
        ends_on: "2099-02-02",
      },
      {
        kind: "general",
        name: "Mudança",
        happens_on: "2099-02-10",
        ends_on: null,
      },
    ])
    .throwOnError();
  await database
    .from("goals")
    .insert({ name: "Casa", target_cents: 100000, target_on: "2099-02-10" })
    .throwOnError();

  await page.goto("/calendar?month=2099-02");
  await expect(
    page.getByRole("heading", { name: "Fevereiro 2099" }),
  ).toBeVisible();
  const main = page.getByRole("main");
  await expect(main.getByRole("listitem")).toHaveCount(4);
  await expect(main.getByRole("link", { name: /^Renda/ })).toContainText(
    "500,00 €",
  );
  // The payment of the 31st is on the last day of February.
  await expect(
    main.getByRole("link", { name: "28 de fevereiro, 1 coisa" }),
  ).toBeVisible();
  await expect(
    main.getByRole("link", { name: "2 de fevereiro, 1 coisa" }),
  ).toHaveAttribute("href", "#d2099-02-01");
  expect(await findProblems(page)).toEqual([]);

  // With the keyboard: from a day to its things, and to the page of one.
  await tabTo(page, "10 de fevereiro, 2 coisas");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#d2099-02-10$/);
  await page.keyboard.press("Tab");
  await expect(main.getByRole("link", { name: /^Mudança/ })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Mudança" })).toBeVisible();
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Fevereiro 2099" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Mês anterior" }).click();
  await expect(
    page.getByRole("heading", { name: "Janeiro 2099" }),
  ).toBeVisible();
  await expect(main.getByRole("link", { name: /^Praia/ })).toBeVisible();
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  expect(await findBadBoxes(page, 44)).toEqual([]);

  await page.getByRole("link", { name: "Este mês" }).click();
  await expect(page.getByText("Nada marcado neste mês")).toBeVisible();
});
