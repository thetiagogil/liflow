import { today } from "@/shared/utils/date";
import { findBadBoxes, findProblems } from "./checks";
import { expect, test } from "./person";

test("an address that does not exist leads back to Início", async ({
  page,
  home,
}) => {
  void home;
  const missing = [
    "/nada",
    "/finance/nada/mesmo",
    "/finance/lists/nada",
    "/goals/00000000-0000-4000-8000-000000000000",
  ];
  for (const address of missing) {
    const answer = await page.goto(address);
    expect(answer?.status(), address).toBe(404);
    await expect(
      page.getByRole("heading", { name: "Esta página não existe" }),
    ).toBeVisible();
  }

  expect(await findProblems(page)).toEqual([]);
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  expect(await findBadBoxes(page, 44)).toEqual([]);
  await page
    .getByRole("main")
    .getByRole("link", { name: "Voltar ao Início" })
    .click();
  await expect(page).toHaveURL("/");
});

test("a page that breaks says so, and can be tried again", async ({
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
      kind: "expense",
      cents: 1000,
      happened_on: today(),
      account_id: account.id,
    })
    .throwOnError();

  // No amount can be written in this browser until it is mended.
  await page.addInitScript(() => {
    const { NumberFormat } = Intl;
    const own = Object.getOwnPropertyDescriptor(
      NumberFormat.prototype,
      "format",
    )!;
    Object.defineProperty(NumberFormat.prototype, "format", {
      configurable: true,
      get() {
        throw new Error("broken on purpose");
      },
    });
    Object.assign(window, {
      mend: () => Object.defineProperty(NumberFormat.prototype, "format", own),
    });
  });
  await page.goto("/finance");
  await expect(
    page.getByRole("heading", { name: "Algo correu mal" }),
  ).toBeVisible();
  expect(await findProblems(page)).toEqual([]);

  await page.evaluate(() => (window as unknown as { mend(): void }).mend());
  await page.getByRole("button", { name: "Tentar outra vez" }).click();
  await expect(page.getByRole("heading", { name: "Resumo" })).toBeVisible();
});
