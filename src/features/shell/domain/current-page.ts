import type { AppModule } from "@/shared/module";

/** The part of a module that the menus need. It can go to the browser. */
export type MenuModule = Pick<AppModule, "name" | "colour" | "icon" | "pages">;

/** The module and the page an address belongs to. Início belongs to none. */
export function findCurrentPage(modules: MenuModule[], address: string) {
  const matches = modules
    .flatMap((module) => module.pages.map((page) => ({ module, page })))
    .filter(
      ({ page }) =>
        address === page.href || address.startsWith(`${page.href}/`),
    )
    // "/finance/lists" is also inside "/finance". The longest one is right.
    .sort((a, b) => b.page.href.length - a.page.href.length);

  return matches[0];
}

/** How many places a phone has beside its round button. */
const placesInBar = 4;

/** The pages in the bar of a phone, and the others when they don't all fit. */
export function splitPages(pages: MenuModule["pages"][number][]) {
  if (pages.length <= placesInBar) return { inBar: pages, inMore: [] };

  return {
    inBar: pages.filter(({ inMore }) => !inMore),
    inMore: pages.filter(({ inMore }) => inMore),
  };
}
