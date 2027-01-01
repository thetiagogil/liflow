import { addDays, today } from "@/shared/utils/date";
import { findBadBoxes, findProblems } from "./checks";
import { expect, test } from "./person";

const agreement = {
  text_version: 3,
  tracks: ["sleep", "pains", "medicines"],
  ask_on: [],
};

test("an appointment shows on Início and in the calendar", async ({
  page,
  person,
  home,
}) => {
  void home;
  const { database } = person;
  await database.from("health_agreements").insert(agreement).throwOnError();
  await page.goto("/health/appointments");
  await expect(page.getByText("Ainda sem consultas")).toBeVisible();

  const window = page.getByRole("dialog");
  await page
    .locator("[data-page-top]")
    .getByRole("button", { name: "Adicionar" })
    .click();
  await window.getByLabel("Consulta").fill("Dentista");
  await window.getByLabel("Dia", { exact: true }).fill(addDays(today(), 3));
  await window.getByLabel("Hora").fill("10:30");
  await window.getByLabel("Local").fill("Clínica");
  expect(await findProblems(page)).toEqual([]);
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  const row = page.getByRole("button", { name: /^Dentista/ });
  await expect(row).toContainText("10:30");

  await page.goto("/");
  await expect(
    page.getByText("Dentista").filter({ visible: true }),
  ).toBeVisible();
  await page.goto(`/calendar?month=${addDays(today(), 3).slice(0, 7)}`);
  const link = page
    .getByRole("main")
    .getByRole("link", { name: /^Dentista/ })
    .filter({ visible: true });
  await expect(link).toHaveAttribute("href", "/health/appointments");

  await page.goto("/health/appointments");
  await row.click();
  await window.getByLabel("Dia", { exact: true }).fill(addDays(today(), -3));
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  await expect(page.getByText("Nenhuma consulta marcada.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Última vez" })).toBeVisible();

  await row.click();
  await window.getByRole("button", { name: "Apagar" }).click();
  await page
    .getByRole("dialog", { name: "Apagar esta consulta?" })
    .getByRole("button", { name: "Apagar" })
    .click();
  await expect(page.getByText("Ainda sem consultas")).toBeVisible();
});

test("a vaccine is due until the next dose is taken", async ({
  page,
  person,
  home,
}) => {
  void home;
  const { database } = person;
  await database.from("health_agreements").insert(agreement).throwOnError();
  await database
    .from("vaccines")
    .insert({
      day: addDays(today(), -400),
      name: "Gripe",
      next_on: addDays(today(), -35),
    })
    .throwOnError();
  await page.goto("/health");

  // From the window of the whole app, which starts on the open module.
  await page
    .getByRole("button", { name: "Adicionar", exact: true })
    .filter({ visible: true })
    .click();
  const window = page.getByRole("dialog");
  await window.getByText("Vacina", { exact: true }).first().click();
  await window.getByLabel("Vacina", { exact: true }).last().fill("gripe");
  // On a phone, four choices side by side still have whole words.
  const lines = await window
    .getByText("Medicação", { exact: true })
    .evaluate((element) => {
      const range = document.createRange();
      range.selectNodeContents(element.lastChild!);
      return range.getClientRects().length;
    });
  expect(lines).toBe(1);

  await window.getByLabel("Dia", { exact: true }).fill(addDays(today(), 2));
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window.getByRole("alert")).toContainText("depois de hoje");
  await window.getByLabel("Dia", { exact: true }).fill(today());
  await window.getByLabel("Próxima dose").fill(addDays(today(), -1));
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window.getByRole("alert")).toContainText("depois desta");
  await window.getByLabel("Próxima dose").fill("");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);

  await page.goto("/health/vaccines");
  await expect(page.getByText("Nenhuma dose marcada.")).toBeVisible();
  await expect(page.getByRole("button", { name: /^gripe/i })).toHaveCount(2);
});

test("who agreed before appointments existed is asked again", async ({
  page,
  person,
  home,
}) => {
  void home;
  const { database } = person;
  await database
    .from("health_agreements")
    .insert({ ...agreement, text_version: 2 })
    .throwOnError();

  for (const address of ["/health/appointments", "/health/vaccines"]) {
    await page.goto(address);
    await expect(
      page.getByText("O consentimento foi atualizado"),
    ).toBeVisible();
  }
  await page.getByLabel(/^Concordo/).check();
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByText("Ainda sem vacinas")).toBeVisible();
});

test("the old addresses still open", async ({ page, person, home }) => {
  void home;
  await person.database
    .from("health_agreements")
    .insert({ ...agreement, tracks: ["weight", "sleep"] })
    .throwOnError();
  for (const [before, now] of [
    ["/body", "/fitness"],
    ["/body/weight", "/fitness/weight"],
    ["/body/health", "/health/wellbeing"],
  ] as const) {
    await page.goto(before);
    await expect(page).toHaveURL(now);
  }
});

test("the lists have room for a finger and for large text", async ({
  page,
  person,
  home,
}) => {
  void home;
  const { database } = person;
  await database.from("health_agreements").insert(agreement).throwOnError();
  const days = [20, 3, -40, -300].map((count) => addDays(today(), count));
  await database
    .from("appointments")
    .insert(
      days.map((day) => ({
        day,
        name: "Médico de família",
        starts_at: "10:30",
        place: "Centro de saúde",
        note: "Levar as análises",
      })),
    )
    .throwOnError();
  await database
    .from("vaccines")
    .insert({
      day: addDays(today(), -300),
      name: "Tétano",
      next_on: addDays(today(), 20),
    })
    .throwOnError();

  for (const address of ["/", "/health/appointments", "/health/vaccines"]) {
    await page.goto(address);
    expect(await findProblems(page), address).toEqual([]);
    expect(await findBadBoxes(page, 44), address).toEqual([]);
    await page.addStyleTag({ content: "html { font-size: 200% }" });
    expect(await findBadBoxes(page, 44), address).toEqual([]);
  }
});
