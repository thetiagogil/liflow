import { addDays, findWeekday, today, weekStart } from "@/shared/utils/date";
import { findBadBoxes, findProblems } from "./checks";
import { expect, test } from "./person";

test("a habit is added, ticked on Início and deleted", async ({
  page,
  person,
  home,
}) => {
  void home;
  const { database } = person;
  const window = page.getByRole("dialog");
  await page.goto("/goals");
  await page
    .locator("[data-page-top]")
    .getByRole("button", { name: "Adicionar" })
    .click();
  await window.getByText("Hábito", { exact: true }).first().click();
  await window.getByLabel("Hábito", { exact: true }).last().fill("Ler");
  expect(await findProblems(page)).toEqual([]);
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  await expect(page.getByText("Todos os dias")).toBeVisible();

  await page.goto("/");
  const left = page.getByRole("heading", { name: "Falta 1 para hoje" });
  await expect(left).toBeVisible();
  await page.getByRole("checkbox", { name: /^Ler/ }).check();
  await expect(
    page.getByRole("heading", { name: "Tudo feito por hoje" }),
  ).toBeVisible();
  await expect(page.getByText("1 de 7 esta semana")).toBeVisible();
  expect(await findProblems(page)).toEqual([]);

  // The same day is on Objetivos, where it can be taken back.
  await page.goto("/goals");
  const days = page.getByRole("main").getByRole("checkbox");
  await expect(days).toHaveCount(7);
  await expect(days.and(page.locator(":checked"))).toHaveCount(1);
  await days.and(page.locator(":checked")).uncheck();
  await expect(page.getByText("0 de 7")).toBeVisible();
  expect((await database.from("habit_ticks").select()).data).toEqual([]);

  await page.getByRole("button", { name: "Editar: Ler" }).click();
  await window.getByLabel("Frequência").selectOption("1 vez por semana");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  await expect(page.getByText("0 de 1")).toBeVisible();

  await page.getByRole("button", { name: "Editar: Ler" }).click();
  await window.getByRole("button", { name: "Apagar" }).click();
  await page
    .getByRole("dialog", { name: "Apagar o hábito?" })
    .getByRole("button", { name: "Apagar" })
    .click();
  await expect(page.getByText("Ainda sem objetivos nem hábitos")).toBeVisible();
});

test("a day that can't be saved goes back, and weeks in a row are counted", async ({
  page,
  person,
  home,
}) => {
  void home;
  const { database } = person;
  const { data: habit } = await database
    .from("habits")
    .insert({ name: "Alongamentos", times: 1, module: "fitness" })
    .select("id")
    .single()
    .throwOnError();
  const monday = weekStart(today());
  await database
    .from("habit_ticks")
    .insert(
      [-7, -14].map((count) => ({
        habit_id: habit!.id,
        day: addDays(monday, count),
      })),
    )
    .throwOnError();

  await page.goto("/goals");
  await expect(page.getByText("2 semanas seguidas")).toBeVisible();
  const circles = page.getByRole("main").getByRole("checkbox");
  // On a Sunday, no day of the week is still to come.
  if (findWeekday(today()) !== "sun") {
    await expect(circles.last()).toBeDisabled();
  }

  await page.route("**/*", (route) =>
    route.request().method() === "POST" ? route.abort() : route.fallback(),
  );
  await circles.first().click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Não foi possível guardar",
  );
  await expect(circles.first()).not.toBeChecked();

  for (const address of ["/", "/goals"]) {
    await page.goto(address);
    expect(await findProblems(page), address).toEqual([]);
    expect(await findBadBoxes(page, 44), address).toEqual([]);
    await page.addStyleTag({ content: "html { font-size: 200% }" });
    expect(await findBadBoxes(page, 44), address).toEqual([]);
  }
});
