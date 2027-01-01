import { expect, type Page } from "@playwright/test";
import type { AxeResults } from "axe-core";

/** Presses Tab until something with this name has the focus, and shows it. */
export async function tabTo(page: Page, name: string) {
  const focused = page.locator(":focus");

  for (let presses = 0; presses < 40; presses++) {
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

export async function findProblems(page: Page, skippedRules: string[] = []) {
  // Base UI puts these around an open window, to keep the Tab key inside.
  const everything = { exclude: [["[data-base-ui-focus-guard]"]] };
  const rules = Object.fromEntries(
    skippedRules.map((id) => [id, { enabled: false }]),
  );
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  const { violations } = await page.evaluate<AxeResults>(
    `axe.run(${JSON.stringify(everything)}, { rules: ${JSON.stringify(rules)} })`,
  );

  return violations.map(({ id, nodes }) => [id, nodes.map((n) => n.html)]);
}

/** Links and buttons that are small, cut or on top of each other. */
export async function findBadBoxes(page: Page, smallest: number) {
  return page.evaluate((smallest) => {
    const bad: string[] = [];
    const root = document.documentElement;
    if (root.scrollWidth > root.clientWidth) bad.push("page wider than screen");

    // What is behind an open window doesn't count.
    const shown = [...document.querySelectorAll("[role=dialog]")].at(-1);
    const visible = (selector: string) =>
      [...(shown ?? document).querySelectorAll<HTMLElement>(selector)].filter(
        (element) =>
          // Of the two menus, the closed one is there but not seen.
          element.checkVisibility({ visibilityProperty: true }),
      );
    const barName = "[data-bar] nav, [data-form-actions], [aria-label=Avisos]";
    const [bar] = visible("[data-bar] nav");
    if (bar) {
      const place = window.scrollY;
      window.scrollTo(0, root.scrollHeight);
      const end = document.querySelector("main")!.getBoundingClientRect();
      if (end.bottom > bar.getBoundingClientRect().top + 1) {
        bad.push("the bar covers the end of the page");
      }
      window.scrollTo(0, place);
    }

    const targets = visible("a, button");
    const boxes = targets.map((element) => element.getBoundingClientRect());

    targets.forEach((element, index) => {
      const name = element.ariaLabel ?? element.textContent;
      const box = boxes[index]!;
      if (box.height < smallest || box.width < smallest) {
        bad.push(`${name}: ${box.width} x ${box.height}`);
      }

      // The page scrolls under the bar of a phone and a notice, and a form
      // under its buttons.
      const isInBar = Boolean(element.closest(barName));
      targets.slice(index + 1).forEach((other, offset) => {
        const to = boxes[index + 1 + offset]!;
        if (Boolean(other.closest(barName)) !== isInBar) return;
        const apart =
          box.right <= to.left ||
          to.right <= box.left ||
          box.bottom <= to.top ||
          to.bottom <= box.top;
        if (!apart) bad.push(`${name} is on top of ${other.textContent}`);
      });
    });

    const words = document.createTreeWalker(
      shown ?? document.body,
      NodeFilter.SHOW_TEXT,
    );
    while (words.nextNode()) {
      const parent = words.currentNode.parentElement!;
      const place = parent.closest("a, button, p, h1, h2");
      if (!place || !parent.checkVisibility({ visibilityProperty: true })) {
        continue;
      }
      // Words only for screen readers, some of them only on a phone.
      const isOnlyRead =
        parent.closest(".sr-only") || place.getBoundingClientRect().width <= 1;
      if (isOnlyRead) continue;

      const range = document.createRange();
      range.selectNodeContents(words.currentNode);
      const text = range.getBoundingClientRect();
      const box = place.getBoundingClientRect();
      // The box of a letter is a bit taller than its line, also when it fits.
      const room = parseFloat(getComputedStyle(place).fontSize) * 0.15 + 1;
      const isCut =
        text.left < Math.max(box.left, 0) - 1 ||
        text.right > Math.min(box.right, root.clientWidth) + 1 ||
        text.top < box.top - room ||
        text.bottom > box.bottom + room;
      if (isCut) bad.push(`cut: ${place.textContent}`);
    }

    return bad;
  }, smallest);
}
