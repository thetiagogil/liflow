import { findBadBoxes, findProblems, tabTo } from "./checks";
import { expect, test } from "./person";

const green = "rgb(10, 116, 56)";
const white = "rgb(255, 255, 255)";
const pages = [
  "/",
  "/calendar",
  "/goals",
  "/habits",
  "/account",
  "/modules",
  "/finance",
  "/finance/entries",
  "/finance/entries/categories",
  "/finance/accounts",
  "/finance/lists",
  "/finance/plan",
  "/finance/people",
  "/fitness",
  "/health",
];

test.beforeEach(({ home }) => home);

test("Início shows the day, and says when there is nothing yet", async ({
  page,
}) => {
  await expect(
    page.getByRole("heading", { name: "Nada para registar" }),
  ).toBeVisible();
  await expect(page.getByText("O teu dia aparece aqui")).toBeVisible();
  await expect(page.getByText("Ainda sem contas.")).toBeVisible();
  await expect(page.getByText("Por configurar.")).toHaveCount(2);
  await expect(
    page.getByText(/^\p{Lu}\p{Ll}+, \d+ de \p{Ll}+$/u),
  ).toBeVisible();
  for (const text of [/^Registado hoje/, "A seguir"]) {
    await expect(page.getByText(text, { exact: true })).toHaveCount(0);
  }
});

test("finance opens from Início with its own menu and colour", async ({
  page,
}, { project }) => {
  const isPhone = project.name === "phone";
  await page.getByRole("main").getByRole("link", { name: "Finanças" }).click();
  await expect(page).toHaveURL("/finance");
  await expect(page.getByRole("heading", { name: "Resumo" })).toBeVisible();

  const menu = page.getByRole("navigation", { name: "Finanças" });
  await expect(menu.getByRole("link")).toHaveText(
    isPhone
      ? ["Resumo", "Movimentos", "Contas"]
      : ["Resumo", "Movimentos", "Listas", "Contas", "Plano"],
  );
  await expect(menu.locator("[aria-current=page]")).toHaveText("Resumo");

  const name = page.getByRole("banner").getByText("Finanças");
  await expect(name.filter({ visible: true })).toHaveCSS(
    "color",
    isPhone ? white : green,
  );
  await expect(page.locator("[data-page-top]")).toHaveCSS(
    "background-color",
    green,
  );

  // The menu of finance takes the place of the main one.
  const mainMenu = page.getByRole("navigation", { name: "Menu principal" });
  await expect(mainMenu).toHaveCount(0);
  const place = await page.getByRole("main").boundingBox();
  await page.getByRole("link", { name: "Voltar ao Início" }).click();
  await expect(page).toHaveURL("/");
  await expect(menu).toHaveCount(0);
  await expect(mainMenu.getByRole("link")).toHaveText(
    isPhone
      ? ["Início", "Calendário", "Objetivos"]
      : [
          "Início",
          "Calendário",
          "Objetivos",
          "Hábitos",
          "Finanças",
          "Fitness",
          "Saúde",
        ],
  );

  // The page stays where it is when the menu changes.
  const { x, y, width } = (await page.getByRole("main").boundingBox())!;
  expect({ x, y, width }).toEqual({
    x: place!.x,
    y: place!.y,
    width: place!.width,
  });
});

test("the bar of a phone keeps the other pages one tap away", async ({ page }, {
  project,
}) => {
  test.skip(project.name !== "phone");
  const window = page.getByRole("dialog");
  await page.getByRole("button", { name: "Mais" }).click();
  await expect(window.getByRole("link")).toHaveText([
    "Hábitos",
    "Finanças",
    "Fitness",
    "Saúde",
  ]);
  expect(await findProblems(page)).toEqual([]);
  await window.getByRole("link", { name: "Finanças" }).click();
  await expect(page).toHaveURL("/finance");
  await expect(window).toHaveCount(0);

  await page.getByRole("button", { name: "Mais" }).click();
  await expect(window.getByRole("link")).toHaveText(["Listas", "Plano"]);
  await window.getByRole("link", { name: "Plano" }).click();
  await expect(page).toHaveURL("/finance/plan");
  await expect(window).toHaveCount(0);
});

test("the pages use all the width, and start at the same height", async ({
  page,
}) => {
  const places = [];
  for (const address of ["/calendar", "/goals", "/finance", "/finance/lists"]) {
    await page.goto(address);
    const main = page.getByRole("main");
    const top = page.locator("[data-page-top]");
    const box = (await top.locator("+ *").boundingBox())!;
    const { left, right } = await main.evaluate((element) => {
      const { paddingLeft, paddingRight } = getComputedStyle(element);
      const box = element.getBoundingClientRect();
      return {
        left: box.left + parseFloat(paddingLeft),
        right: box.right - parseFloat(paddingRight),
      };
    });
    expect(box.x).toBeCloseTo(left, 0);
    expect(box.x + box.width).toBeCloseTo(right, 0);
    places.push(Math.round((await top.boundingBox())!.y));
  }
  expect(new Set(places).size).toBe(1);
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
  await page.keyboard.press("ArrowDown");
  await expect(
    page.getByRole("menuitem", { name: "Terminar sessão" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/login");
});

for (const address of pages) {
  test(`${address} has no accessibility problems`, async ({ page }) => {
    await page.goto(address);
    expect(await findProblems(page)).toEqual([]);

    // These two open with the window that asks for the consent.
    if (address === "/fitness" || address === "/health") {
      const window = page.getByRole("dialog");
      await window.getByRole("button", { name: "Fechar" }).click();
      await expect(window).toHaveCount(0);
      expect(await findProblems(page)).toEqual([]);
    }
    await page.getByRole("button", { name: "Conta de test-" }).click();
    await expect(page.getByRole("menuitem")).toHaveText([
      "Conta",
      "Módulos",
      "Terminar sessão",
    ]);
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
