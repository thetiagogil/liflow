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
