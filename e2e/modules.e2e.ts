import { today } from "@/shared/utils/date";
import { findProblems } from "./checks";
import { expect, test } from "./person";

test("a module that is off is nowhere in the app, and keeps its data", async ({
  page,
  person,
  home,
}, { project }) => {
  void home;
  const { database } = person;
  await database
    .from("health_agreements")
    .insert({ text_version: 3, tracks: ["weight", "sleep"], ask_on: [] })
    .throwOnError();
  await database
    .from("appointments")
    .insert({ day: today(), name: "Dentista" })
    .throwOnError();
  const main = page.getByRole("main");
  const appointment = main.getByText("Dentista").filter({ visible: true });
  await page.goto("/calendar");
  await expect(appointment.first()).toBeVisible();

  await page.getByRole("button", { name: "Conta de test-" }).click();
  await page.getByRole("menuitem", { name: "Módulos" }).click();
  await expect(page).toHaveURL("/modules");
  const box = (name: string) =>
    page.getByRole("checkbox", { name: new RegExp(`^${name}`) });
  await box("Saúde").uncheck();
  await box("Fitness").uncheck();
  // One always stays on.
  await expect(box("Finanças")).toBeDisabled();
  expect(await findProblems(page)).toEqual([]);
  const { data } = await database.from("profiles").select("modules").single();
  expect(data!.modules).toEqual(["finance"]);

  await page.goto("/");
  await expect(main.getByRole("link", { name: /^Finanças/ })).toBeVisible();
  await expect(main.getByRole("link", { name: /^Saúde/ })).toHaveCount(0);
  if (project.name === "computer") {
    await expect(
      page.getByRole("navigation", { name: "Menu principal" }),
    ).not.toContainText("Saúde");
  }
  await page.goto("/calendar");
  await expect(appointment).toHaveCount(0);
  await page.goto("/health/appointments");
  await expect(page).toHaveURL("/modules");

  await box("Saúde").check();
  await expect(box("Finanças")).toBeEnabled();
  await page.goto("/health/appointments");
  await expect(appointment.first()).toBeVisible();
});

test("a module that is off is not an area, but stays on what had it", async ({
  page,
  person,
  home,
}) => {
  void home;
  await person.database
    .from("habits")
    .insert({ name: "Alongar", module: "fitness", times: 3 })
    .throwOnError();
  await person.database
    .rpc("turn_module", { in_module: "fitness", in_on: false })
    .throwOnError();
  const window = page.getByRole("dialog");
  const areas = window.getByLabel("Área").locator("option");

  await page.goto("/habits");
  await page
    .locator("[data-page-top]")
    .getByRole("button", { name: "Adicionar" })
    .click();
  await expect(areas).toHaveText(["Toda a app", "Finanças", "Saúde"]);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /^Editar/ }).click();
  await expect(window.getByLabel("Área")).toHaveValue("fitness");
  await expect(areas).toHaveCount(4);

  // The health data is asked for in the module that is on.
  await page.goto("/account");
  await page.getByRole("link", { name: "Abrir a Saúde" }).click();
  await expect(
    page.getByRole("dialog", { name: "Antes de começar" }),
  ).toBeVisible();
  await expect(page).toHaveURL("/account");
});
