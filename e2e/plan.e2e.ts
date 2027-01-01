import { addDays, today, weekStart } from "@/shared/utils/date";
import { findBadBoxes, findProblems } from "./checks";
import { expect, test } from "./person";

const tracks = ["weight", "workouts"];
const agreement = { text_version: 2, tracks, ask_on: [] };

test("something is planned, ticked on Início and logged", async ({
  page,
  person,
  home,
}) => {
  void home;
  const { database } = person;
  await database.from("health_agreements").insert(agreement).throwOnError();
  await page.goto("/fitness/plan");
  await expect(page.getByText("Ainda sem plano")).toBeVisible();

  const window = page.getByRole("dialog");
  const top = page.locator("[data-page-top]");
  await top.getByRole("button", { name: "Adicionar" }).click();
  await window.getByLabel("Atividade").last().fill("Ginásio");
  await window.getByLabel("Duração").fill("45");
  await window
    .getByLabel("Frequência", { exact: true })
    .selectOption("Alguns dias");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window.getByRole("alert")).toContainText("pelo menos um dia");
  expect(await findProblems(page)).toEqual([]);
  await window
    .getByLabel("Frequência", { exact: true })
    .selectOption("Todos os dias");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);

  await top.getByRole("button", { name: "Adicionar" }).click();
  await window.getByText("Outra atividade").click();
  await expect(window.getByLabel("Duração")).toHaveCount(0);
  await window.getByLabel("Atividade").last().fill("Beber água");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);

  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Faltam 2 para hoje" }),
  ).toBeVisible();
  const gym = page.getByRole("checkbox", { name: /^Ginásio/ });
  await gym.check();
  await expect(page.getByText("1 de 2", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Falta 1 para hoje" }),
  ).toBeVisible();
  const { data } = await database.from("workouts").select();
  expect(data).toMatchObject([{ day: today(), name: "Ginásio", minutes: 45 }]);
  expect(await findProblems(page)).toEqual([]);

  await page.getByRole("checkbox", { name: "Beber água" }).check();
  await expect(
    page.getByRole("heading", { name: "Tudo feito por hoje" }),
  ).toBeVisible();
  await page.reload();
  await expect(gym).toBeChecked();
  await gym.uncheck();
  await expect(page.getByText("1 de 2", { exact: true })).toBeVisible();
  expect((await database.from("workouts").select()).data).toEqual([]);

  // Without a connection it says so, and the tick goes back.
  await page.route("**/*", (route) =>
    route.request().method() === "POST" ? route.abort() : route.fallback(),
  );
  await gym.click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Não foi possível guardar",
  );
  await expect(gym).not.toBeChecked();
});

test("changing the plan keeps the days before as they were", async ({
  page,
  person,
  home,
}) => {
  void home;
  const { database } = person;
  await database.from("health_agreements").insert(agreement).throwOnError();
  const { data: walk } = await database
    .from("plan_items")
    .insert({
      title: "Caminhada",
      days: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
      starts_on: addDays(today(), -14),
    })
    .select()
    .single()
    .throwOnError();
  const before = addDays(weekStart(today()), -1);
  await database
    .from("plan_ticks")
    .insert({ item_id: walk!.id, day: before })
    .throwOnError();

  await page.goto("/fitness/plan");
  const window = page.getByRole("dialog");
  await page.getByRole("button", { name: /^Caminhada/ }).click();
  await window.getByLabel("Atividade").last().fill("Corrida");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  await expect(page.getByRole("checkbox", { name: "Corrida" })).toBeVisible();

  await page.goto(`/fitness/plan?day=${before}`);
  await expect(page.getByRole("checkbox", { name: "Caminhada" })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Corrida" })).toHaveCount(0);

  await page.getByRole("button", { name: /^Corrida/ }).click();
  await window.getByRole("button", { name: "Retirar do plano" }).click();
  await page
    .getByRole("dialog", { name: "Retirar do plano?" })
    .getByRole("button", { name: "Retirar do plano" })
    .click();
  await expect(page.getByRole("button", { name: /^Corrida/ })).toHaveCount(0);
  await expect(page.getByRole("checkbox", { name: "Caminhada" })).toBeChecked();
});

test("who agreed to the text without the plan is asked again", async ({
  page,
  person,
  home,
}) => {
  void home;
  const agreements = person.database.from("health_agreements");
  await agreements.insert({ ...agreement, text_version: 1 }).throwOnError();

  await page.goto("/fitness");
  await expect(page.getByLabel("Peso", { exact: true })).toBeVisible();
  await page.goto("/fitness/plan");
  await expect(page.getByText("O consentimento foi atualizado")).toBeVisible();
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "é necessário o teu consentimento",
  );
  expect(await findProblems(page)).toEqual([]);
  await page.getByLabel(/^Concordo/).check();
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByText("Ainda sem plano")).toBeVisible();
  const { data } = await agreements.select().single();
  expect(data).toMatchObject({ text_version: 3, tracks });
});

test("the plan has room for a finger and for large text", async ({
  page,
  person,
  home,
}) => {
  void home;
  const { database } = person;
  await database.from("health_agreements").insert(agreement).throwOnError();
  await database
    .from("plan_items")
    .insert(
      ["Preparar o almoço de amanhã", "Ginásio"].map((title, index) => ({
        title,
        days: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
        minutes: index ? 95 : null,
        starts_on: addDays(today(), -14),
      })),
    )
    .throwOnError();

  for (const address of [
    "/",
    "/fitness/plan",
    `/fitness/plan?day=${addDays(today(), -7)}`,
  ]) {
    await page.goto(address);
    expect(await findProblems(page), address).toEqual([]);
    expect(await findBadBoxes(page, 44), address).toEqual([]);
    await page.addStyleTag({ content: "html { font-size: 200% }" });
    expect(await findBadBoxes(page, 44), address).toEqual([]);
  }
});
