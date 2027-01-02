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
  await page.getByRole("link", { name: "Editar plano" }).click();
  await expect(page).toHaveURL("/fitness/plan/edit");

  // By its name alone, it is for every day.
  const window = page.getByRole("dialog");
  const name = page.getByLabel("Nova atividade");
  await name.fill("Ginásio");
  await name.press("Enter");
  const change = page.getByRole("button", { name: "Editar: Ginásio" });
  await expect(change).toBeVisible();
  await expect(name).toHaveValue("");
  await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(7);
  await change.click();
  await window.getByText("Treino", { exact: true }).click();
  await window.getByLabel("Duração").fill("45");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  await expect(page.getByText("Treino, 45 min")).toBeVisible();
  await name.fill("Beber água");
  await page
    .getByRole("main")
    .getByRole("button", { name: "Adicionar" })
    .click();
  await expect(
    page.getByRole("button", { name: "Editar: Beber água" }),
  ).toBeVisible();
  expect(await findProblems(page)).toEqual([]);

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

  await page.goto("/fitness/plan/edit");
  const window = page.getByRole("dialog");
  await page.getByRole("button", { name: "Editar: Caminhada" }).click();
  await window.getByLabel("Atividade").last().fill("Corrida");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  await page.goto("/fitness/plan");
  await expect(page.getByRole("checkbox", { name: "Corrida" })).toBeVisible();

  await page.goto(`/fitness/plan?day=${before}`);
  await expect(page.getByRole("checkbox", { name: "Caminhada" })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Corrida" })).toHaveCount(0);

  await page.goto("/fitness/plan/edit");
  const run = page.getByRole("button", { name: "Editar: Corrida" });
  await run.click();
  await window.getByRole("button", { name: "Retirar do plano" }).click();
  await expect(window).toHaveCount(0);
  await expect(run).toHaveCount(0);
  await page.goto(`/fitness/plan?day=${before}`);
  await expect(page.getByRole("checkbox", { name: "Caminhada" })).toBeChecked();
});

test("the days of the plan change with a tap, and the last one stays", async ({
  page,
  person,
  home,
}) => {
  void home;
  const { database } = person;
  await database.from("health_agreements").insert(agreement).throwOnError();
  await database
    .from("plan_items")
    .insert({
      title: "Ginásio",
      days: ["mon", "wed", "fri"],
      minutes: 60,
      starts_on: addDays(today(), -14),
    })
    .throwOnError();
  const readDays = async () =>
    (await database.from("plan_items").select("days").is("ends_on", null)).data;
  await page.goto("/fitness/plan/edit");
  const day = (name: string) =>
    page.getByRole("checkbox", { name: `Ginásio, ${name}` });

  // Faster than it saves, and the first one makes a new version.
  await day("terça").check();
  await day("segunda").uncheck();
  await day("sexta").uncheck();
  await expect.poll(readDays).toEqual([{ days: ["wed", "tue"] }]);
  await page
    .getByRole("region", { name: "Avisos" })
    .getByRole("button", { name: "Anular" })
    .click();
  await expect(day("sexta")).toBeChecked();
  await expect.poll(readDays).toEqual([{ days: ["wed", "fri", "tue"] }]);

  await day("sexta").uncheck();
  await day("terça").uncheck();
  await day("quarta").click();
  await expect(day("quarta")).toBeChecked();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "pelo menos um dia",
  );
  await expect.poll(readDays).toEqual([{ days: ["wed"] }]);
  const { data } = await database.from("plan_items").select("days, minutes");
  // The days before stay as they were.
  expect(data).toHaveLength(2);
  expect(data).toContainEqual({ days: ["mon", "wed", "fri"], minutes: 60 });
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
    "/fitness/plan/edit",
    "/fitness/food",
    `/fitness/plan?day=${addDays(today(), -7)}`,
  ]) {
    await page.goto(address);
    expect(await findProblems(page), address).toEqual([]);
    expect(await findBadBoxes(page, 44), address).toEqual([]);
    await page.addStyleTag({ content: "html { font-size: 200% }" });
    expect(await findBadBoxes(page, 44), address).toEqual([]);
  }
});
