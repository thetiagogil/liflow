import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { CalendarPage } from "@/features/calendar/components/calendar-page";
import { readDates } from "@/features/calendar/server/dates";
import { HomeView } from "@/features/home/components/home-view";
import { fitness, health } from "@/modules/body/module";
import { finance } from "@/modules/finance/module";
import { defaultLocale, timeZone } from "@/shared/i18n/config";
import messages from "@/shared/i18n/pt.json";
import type { AppModule, ModuleHome, TextName } from "@/shared/module";
import { Menus } from "../components/menus";
import { readMenu } from "../server/menu";
import { findCurrentPage } from "./current-page";
import { modules } from "./modules";

// Goals come from the database, which these tests don't have.
vi.mock("@/features/goals/server/goals", () => ({
  readGoalDates: async () => [],
}));

/** What one more module would have in its own file. It is never shipped. */
const garden: AppModule = {
  name: "garden.name" as TextName,
  colour: "fitness",
  icon: "summary",
  pages: [
    { name: "garden.today" as TextName, icon: "summary", href: "/garden" },
    { name: "garden.plants" as TextName, icon: "home", href: "/garden/plants" },
  ],
  loadHome: async () => ({
    toLog: [
      { title: "Regar", action: { label: "Registar", href: "/garden/plants" } },
    ],
    logged: [{ title: "Podar", detail: "Roseira" }],
    next: [{ title: "Semear", day: "2027-01-01", value: "3 vasos" }],
    line: { value: "7 plantas", detail: "todas regadas" },
  }),
  loadDates: async () => [
    { title: "Colher", day: "2027-01-05", href: "/garden/plants" },
  ],
};

/** The one line it would add to the module list. */
const withGarden = [...modules, garden];

const nothing: ModuleHome = {
  toLog: [],
  logged: [],
  next: [],
  line: { empty: "Ainda sem contas." },
};

const texts = {
  ...messages,
  garden: { name: "Jardim", today: "Hoje", plants: "Plantas" },
};

/** The words of a page, as a person reads them, and its HTML. */
function render(content: ReactNode) {
  const html = renderToStaticMarkup(
    <NextIntlClientProvider
      locale={defaultLocale}
      timeZone={timeZone}
      messages={texts}
    >
      {content}
    </NextIntlClientProvider>,
  );

  return { html, text: html.replace(/<[^>]+>/g, "|").replace(/\|+/g, "|") };
}

function renderMenus(address: string) {
  return render(
    <Menus
      modules={withGarden}
      address={address}
      personName="Ana"
      onLogOut={() => {}}
    >
      <main />
    </Menus>,
  );
}

test("the modules have only the pages that work", () => {
  expect(modules).toEqual([finance, fitness, health]);
  expect(finance.pages.map(({ href }) => href)).toEqual([
    "/finance",
    "/finance/entries",
    "/finance/lists",
    "/finance/accounts",
    "/finance/plan",
  ]);
  expect(fitness.pages.map(({ href }) => href)).toEqual([
    "/fitness",
    "/fitness/plan",
    "/fitness/weight",
    "/fitness/food",
    "/fitness/workouts",
  ]);
  expect(health.pages.map(({ href }) => href)).toEqual([
    "/health",
    "/health/wellbeing",
    "/health/appointments",
    "/health/vaccines",
  ]);
});

test("no two modules or pages share an address", () => {
  const addresses = modules.flatMap(({ pages }) => pages.map((p) => p.href));

  expect(new Set(addresses).size).toBe(addresses.length);
});

test.each([
  ["/", undefined],
  ["/finance", "/finance"],
  ["/finance/lists/one", "/finance/lists"],
  ["/finance/other", "/finance"],
  ["/financeiro", undefined],
  ["/garden", "/garden"],
  ["/garden/plants", "/garden/plants"],
  ["/garden/plants/rose", "/garden/plants"],
])("%s belongs to the page %s", (address, page) => {
  expect(findCurrentPage(withGarden, address)?.page.href).toBe(page);
});

test("a page that a person turned off is not in the menu", async () => {
  const [menu] = await readMenu([
    { ...garden, readHiddenPages: async () => ["/garden/plants"] },
  ]);

  expect(menu!.pages.map(({ href }) => href)).toEqual(["/garden"]);
});

test("a new module gets its place in the menus", () => {
  expect(renderMenus("/").html).toContain('href="/garden"');
  expect(renderMenus("/").text).toContain("Jardim");

  const inside = renderMenus("/garden/plants");
  expect(inside.html).toContain('data-module="fitness"');
  expect(inside.text).toContain("Plantas");
  expect(inside.text).not.toContain("Resumo");
});

test("a new module gets its lists and its line on Início", async () => {
  const { html, text } = render(
    <HomeView
      habits={[]}
      today="2026-12-30"
      blocks={[
        { module: finance, home: nothing },
        { module: garden, home: await garden.loadHome() },
      ]}
      dates={[]}
    />,
  );

  expect(text).toContain("|Quarta, 30 de dezembro");
  expect(text).toContain("|Falta 1 registo|");
  expect(text).toContain("|Por registar|Regar|Registar|");
  expect(text).toContain("|Registado hoje|Podar|Roseira|");
  expect(text).toContain("|Finanças|Ainda sem contas.|");
  expect(text).toContain("|Jardim|todas regadas|7 plantas|");
  expect(text).toContain("|A seguir|1 de janeiro|sex|1|Semear|3 vasos|");
  expect(text).not.toContain("O teu dia aparece aqui");
  expect(html).toContain('href="/garden"');
});

test("Início holds the place of the lists while there is nothing", () => {
  const { text } = render(
    <HomeView
      habits={[]}
      today="2026-12-30"
      blocks={[{ module: finance, home: nothing }]}
      dates={[]}
    />,
  );

  expect(text).toContain("|Nada para registar|");
  expect(text).toContain("|Por registar|O teu dia aparece aqui|");
  expect(text).not.toContain("Registado hoje");
  expect(text).not.toContain("A seguir");
});

test("the dates of a new module show in the calendar", async () => {
  const items = await readDates([garden], "2027-01-01", "2027-01-31");
  const { html, text } = render(
    <CalendarPage today="2026-12-30" month="2027-01-01" items={items} />,
  );

  expect(text).toContain("|Janeiro 2027|");
  expect(text).toContain("|Terça, 5 de janeiro");
  expect(text).toContain("|Colher|");
  expect(html).toContain('href="#d2027-01-05"');
  expect(html).toContain('data-module="fitness"');
  expect(html).toContain('href="/garden/plants"');
});
