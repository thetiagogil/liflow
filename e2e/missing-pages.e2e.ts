import { addDays, today } from "@/shared/utils/date";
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
      page.getByRole("heading", { name: "Página não encontrada" }),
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
  await person.database
    .from("health_agreements")
    .insert({ text_version: 1, tracks: ["weight"] })
    .throwOnError();
  await person.database
    .from("weights")
    .insert({ day: addDays(today(), -1), grams: 78100 })
    .throwOnError();

  // No number can be written in this browser until it is mended.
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
  await page.goto("/fitness");
  await expect(
    page.getByRole("heading", { name: "Ocorreu um erro" }),
  ).toBeVisible();
  expect(await findProblems(page)).toEqual([]);

  await page.evaluate(() => (window as unknown as { mend(): void }).mend());
  await page.getByRole("button", { name: "Tentar novamente" }).click();
  await expect(page.getByText("78,1 kg")).toBeVisible();
});
