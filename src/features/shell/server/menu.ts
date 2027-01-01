import type { AppModule } from "@/shared/module";
import type { Start } from "../components/start-window";
import type { MenuModule } from "../domain/current-page";

/** What the menus show: each module, without the pages this person turned off. */
export async function readMenu(modules: AppModule[]): Promise<MenuModule[]> {
  return Promise.all(
    modules.map(async ({ name, colour, icon, pages, readHiddenPages }) => {
      const hidden = (await readHiddenPages?.()) ?? [];
      const [first, ...others] = pages;

      return {
        name,
        colour,
        icon,
        pages: [first, ...others.filter(({ href }) => !hidden.includes(href))],
      };
    }),
  );
}

/** What each module has to ask before it opens, if anything. */
export async function readStarts(modules: AppModule[]): Promise<Start[]> {
  const starts = await Promise.all(
    modules.map(async ({ pages, readStart }) => {
      const start = await readStart?.();

      return start ? [{ ...start, page: pages[0].href }] : [];
    }),
  );

  return starts.flat();
}
