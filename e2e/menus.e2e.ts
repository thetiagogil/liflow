import { expect, test, type Page } from "@playwright/test";
import type { AxeResults } from "axe-core";
import { logIn } from "./log-in";

const blue = "rgb(31, 95, 168)";
const pages = ["/", "/finance"];

test.beforeEach(async ({ page }) => {
  await logIn(page, "ana@example.com", "liflow-local");
  await expect(page).toHaveURL("/");
});

test("Início shows the day, and says when there is nothing yet", async ({
  page,
}) => {
  await expect(
    page.getByRole("heading", { name: "Ainda não há nada para registar" }),
  ).toBeVisible();
  await expect(page.getByText("O teu dia aparece aqui")).toBeVisible();
  await expect(page.getByText("Ainda sem contas.")).toBeVisible();
  await expect(page.getByText(/^[a-zç]+, \d+ de [a-zç]+$/)).toBeVisible();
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
  await expect(menu.getByRole("link")).toHaveText(["Resumo"]);
  await expect(menu.getByRole("link")).toHaveAttribute("aria-current", "page");

  const name = page.getByRole("banner").locator("[data-module=finance]");
  await expect(name.filter({ visible: true })).toHaveCSS("color", blue);

  const mainMenu = page.getByRole("navigation", { name: "Menu principal" });
  if (project.name === "phone") {
    // The bar below now belongs to finance, and the arrow goes back.
    await expect(mainMenu).toHaveCount(0);
    await page.getByRole("link", { name: "Voltar ao Início" }).click();
    await expect(page).toHaveURL("/");
    await expect(mainMenu.getByRole("link")).toHaveText(["Início", "Finanças"]);
  } else {
    // Only pictures, which still have a name.
    await expect(mainMenu.getByRole("link")).toHaveText(["", ""]);
    const box = await mainMenu.locator("..").boundingBox();
    expect(box?.width).toBe(68);
    await mainMenu.getByRole("link", { name: "Início" }).click();
    await expect(page).toHaveURL("/");
    await expect(mainMenu.getByRole("link")).toHaveText(["Início", "Finanças"]);
  }
});

test("the menus work with the keyboard alone", async ({ page }) => {
  await tabTo(page, "Finanças");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/finance");

  await tabTo(page, "Início");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/");

  await tabTo(page, "Conta de Ana");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Sair" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menuitem")).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Sair" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/login");
});

for (const address of pages) {
  test(`${address} has no accessibility problems`, async ({ page }) => {
    await page.goto(address);
    expect(await findProblems(page)).toEqual([]);

    await page.getByRole("button", { name: "Conta de Ana" }).click();
    await expect(page.getByRole("menuitem")).toBeVisible();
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

/** Presses Tab until something with this name has the focus, and shows it. */
async function tabTo(page: Page, name: string) {
  const focused = page.locator(":focus");

  for (let presses = 0; presses < 15; presses++) {
    await page.keyboard.press("Tab");
    const label = await focused.evaluateAll(([element]) =>
      element
        ? (element.getAttribute("aria-label") ?? element.textContent)
        : null,
    );
    if (!label?.includes(name)) continue;

    await expect(focused).toHaveCSS("outline-style", "solid");
    await expect(focused).toHaveCSS("outline-width", "2px");
    return;
  }
  throw new Error(`The Tab key never reached "${name}".`);
}

async function findProblems(page: Page, skippedRules: string[] = []) {
  const rules = Object.fromEntries(
    skippedRules.map((id) => [id, { enabled: false }]),
  );
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  const { violations } = await page.evaluate<AxeResults>(
    `axe.run({ rules: ${JSON.stringify(rules)} })`,
  );

  return violations.map(({ id, nodes }) => [id, nodes.map((n) => n.html)]);
}

/** Links and buttons that are small, cut or on top of each other. */
async function findBadBoxes(page: Page, smallest: number) {
  return page.evaluate((smallest) => {
    const bad: string[] = [];
    const root = document.documentElement;
    if (root.scrollWidth > root.clientWidth) bad.push("page wider than screen");

    const visible = (selector: string) =>
      [...document.querySelectorAll<HTMLElement>(selector)].filter((element) =>
        element.checkVisibility(),
      );
    const targets = visible("a, button");
    const boxes = targets.map((element) => element.getBoundingClientRect());

    targets.forEach((element, index) => {
      const name = element.ariaLabel ?? element.textContent;
      const box = boxes[index]!;
      if (box.height < smallest || box.width < smallest) {
        bad.push(`${name}: ${box.width} x ${box.height}`);
      }

      // The fixed bar of a phone may cover the page, which scrolls under it.
      const isFixed = Boolean(element.closest(".fixed"));
      targets.slice(index + 1).forEach((other, offset) => {
        const to = boxes[index + 1 + offset]!;
        if (Boolean(other.closest(".fixed")) !== isFixed) return;
        const apart =
          box.right <= to.left ||
          to.right <= box.left ||
          box.bottom <= to.top ||
          to.bottom <= box.top;
        if (!apart) bad.push(`${name} is on top of ${other.textContent}`);
      });
    });

    const words = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    while (words.nextNode()) {
      const parent = words.currentNode.parentElement!;
      const place = parent.closest("a, button, p, h1, h2");
      const isOnlyRead = parent.classList.contains("sr-only");
      if (!place?.checkVisibility() || isOnlyRead) continue;

      const range = document.createRange();
      range.selectNodeContents(words.currentNode);
      const text = range.getBoundingClientRect();
      const box = place.getBoundingClientRect();
      const isCut =
        text.left < Math.max(box.left, 0) - 1 ||
        text.right > Math.min(box.right, root.clientWidth) + 1 ||
        text.top < box.top - 1 ||
        text.bottom > box.bottom + 1;
      if (isCut) bad.push(`cut: ${place.textContent}`);
    }

    return bad;
  }, smallest);
}
