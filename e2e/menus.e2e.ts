import { findBadBoxes, findProblems, tabTo } from "./checks";
import { expect, test } from "./person";

const blue = "rgb(31, 95, 168)";
const pages = [
  "/",
  "/calendar",
  "/goals",
  "/account",
  "/finance",
  "/finance/entries",
  "/finance/entries/categories",
  "/finance/accounts",
  "/finance/lists",
  "/finance/plan",
  "/finance/people",
];

test.beforeEach(({ home }) => home);

test("Início shows the day, and says when there is nothing yet", async ({
  page,
}) => {
  await expect(
    page.getByRole("heading", { name: "Ainda não há nada para registar" }),
  ).toBeVisible();
  await expect(page.getByText("O teu dia aparece aqui")).toBeVisible();
  await expect(page.getByText("Ainda sem contas.")).toBeVisible();
  await expect(
    page.getByText(/^\p{Lu}\p{Ll}+, \d+ de \p{Ll}+$/u),
  ).toBeVisible();
  for (const name of ["Registado hoje", "A seguir"]) {
    await expect(page.getByRole("heading", { name })).toHaveCount(0);
  }
});

test("finance opens from Início with its own menu and colour", async ({
  page,
}, { project }) => {
  await page.getByRole("main").getByRole("link", { name: "Finanças" }).click();
  await expect(page).toHaveURL("/finance");
  await expect(page.getByRole("heading", { name: "Resumo" })).toBeVisible();

  const menu = page.getByRole("navigation", { name: "Finanças" });
  await expect(menu.getByRole("link")).toHaveText([
    "Resumo",
    "Movimentos",
    "Listas",
    "Contas",
    "Plano",
  ]);
  await expect(menu.locator("[aria-current=page]")).toHaveText("Resumo");

  const name = page.getByRole("banner").locator("[data-module=finance]");
  await expect(name.filter({ visible: true })).toHaveCSS("color", blue);

  const mainMenu = page.getByRole("navigation", { name: "Menu principal" });
  if (project.name === "phone") {
    // The bar below now belongs to finance, and the arrow goes back.
    await expect(mainMenu).toHaveCount(0);
    await page.getByRole("link", { name: "Voltar ao Início" }).click();
    await expect(page).toHaveURL("/");
    await expect(mainMenu.getByRole("link")).toHaveText([
      "Início",
      "Calendário",
      "Objetivos",
      "Finanças",
    ]);
  } else {
    // Only pictures, which still have a name.
    await expect(mainMenu.getByRole("link")).toHaveText(["", "", "", ""]);
    const box = await mainMenu.locator("..").boundingBox();
    expect(box?.width).toBe(68);
    await mainMenu.getByRole("link", { name: "Início" }).click();
    await expect(page).toHaveURL("/");
    await expect(mainMenu.getByRole("link")).toHaveText([
      "Início",
      "Calendário",
      "Objetivos",
      "Finanças",
    ]);
  }
});

test("the menus work with the keyboard alone", async ({ page }) => {
  await tabTo(page, "Finanças");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/finance");

  await tabTo(page, "Início");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/");

  await tabTo(page, "Conta de test-");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Conta" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menuitem")).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Conta" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "Sair" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/login");
});

for (const address of pages) {
  test(`${address} has no accessibility problems`, async ({ page }) => {
    await page.goto(address);
    expect(await findProblems(page)).toEqual([]);

    await page.getByRole("button", { name: "Conta de test-" }).click();
    await expect(page.getByRole("menuitem")).toHaveText(["Conta", "Sair"]);
    // An open menu floats outside the parts of the page, which is right.
    expect(await findProblems(page, ["region"])).toEqual([]);
  });

  test(`${address} has room for a finger and for large text`, async ({
    page,
  }) => {
    await page.goto(address);
    expect(await findBadBoxes(page, 44)).toEqual([]);

    await page.addStyleTag({ content: "html { font-size: 200% }" });
    expect(await findBadBoxes(page, 44)).toEqual([]);
  });
}

test("the bar of a phone is one line, also on a small phone", async ({ page }, {
  project,
}) => {
  test.skip(project.name !== "phone");
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/finance");
  const bar = page.getByRole("navigation", { name: "Finanças" });
  expect((await bar.boundingBox())?.height).toBeLessThan(80);
  expect(await findBadBoxes(page, 44)).toEqual([]);
});
