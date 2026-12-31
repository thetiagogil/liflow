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
