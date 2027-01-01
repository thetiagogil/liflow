import { addDays, findWeekday, today, weekdays } from "@/shared/utils/date";
import { findBadBoxes, findProblems } from "./checks";
import { expect, test } from "./person";

const tracks = ["weight", "sleep", "food", "workouts", "pains", "medicines"];
const agreement = { text_version: 3, tracks };

test("nothing opens before the person agrees, and it can be taken back", async ({
  page,
  person,
  home,
}) => {
  void home;
  const agreements = person.database.from("health_agreements");
  const window = page.getByRole("dialog");

  // A link asks over the page where the person is, which stays.
  const link = page.getByRole("main").getByRole("link", { name: "Saúde" });
  await link.click();
  await expect(
    window.getByRole("heading", { name: "Antes de começar" }),
  ).toBeVisible();
  expect(await findProblems(page)).toEqual([]);
  expect(await findBadBoxes(page, 44)).toEqual([]);
  await window.getByRole("button", { name: "Fechar" }).click();
  await expect(window).toHaveCount(0);
  await expect(page).toHaveURL("/");
  await expect(link).toBeFocused();

  // The add window asks too, and has nothing to add before.
  await page
    .getByRole("button", { name: "Adicionar" })
    .filter({ visible: true })
    .click();
  await window.getByRole("radio", { name: "Saúde" }).check();
  await expect(window.getByLabel(/^Concordo/)).toBeVisible();
  await window.getByRole("button", { name: "Fechar" }).click();
  await expect(window).toHaveCount(0);

  // An address opens the page of the module, with the same window.
  await page.goto("/fitness/weight");
  await expect(
    window.getByRole("heading", { name: "Antes de começar" }),
  ).toBeVisible();
  // It can be closed, and the page of the module still opens it.
  await window.getByRole("button", { name: "Fechar" }).click();
  await expect(window).toHaveCount(0);
  expect(await findProblems(page)).toEqual([]);
  expect(await findBadBoxes(page, 44)).toEqual([]);
  const menu = page.getByRole("navigation", { name: "Fitness" });
  await expect(menu.getByRole("link")).toHaveText(["Hoje"]);
  await page.getByRole("button", { name: "Configurar" }).click();
  const yes = window.getByLabel(/^Concordo/);
  await expect(yes).not.toBeChecked();

  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(window.getByRole("alert")).toContainText(
    "é necessário o teu consentimento",
  );
  expect((await agreements.select()).data).toEqual([]);
  expect(await findProblems(page)).toEqual([]);

  await page.goto("/");
  await link.click();
  await yes.check();
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page).toHaveURL("/health");
  await expect(window).toHaveCount(0);
  await page.goto("/fitness/weight");
  await expect(page.getByRole("heading", { name: "Peso" })).toBeVisible();
  // On a phone, some of the others are in the window "Mais".
  await expect(menu.getByRole("link", { name: "Peso" })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Comida" })).toBeVisible();
  const { data } = await agreements.select().single().throwOnError();
  expect(data).toMatchObject(agreement);

  await person.database
    .from("weights")
    .insert({ day: today(), grams: 78100 })
    .throwOnError();
  await page.goto("/account");
  await page.getByRole("button", { name: "Gerir" }).first().click();
  await window.getByRole("checkbox", { name: "Comida" }).uncheck();
  expect(await findProblems(page)).toEqual([]);
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  const changed = await agreements.select("tracks").single().throwOnError();
  expect(changed.data.tracks).not.toContain("food");

  await page.getByRole("button", { name: "Gerir" }).first().click();
  await window.getByRole("button", { name: "Retirar consentimento" }).click();
  const question = page.getByRole("dialog", {
    name: "Retirar o consentimento?",
  });
  await expect(question).toContainText("apagados definitivamente");
  await question.getByRole("button", { name: "Retirar consentimento" }).click();
  await expect(
    page.getByText("Ainda não deste o teu consentimento"),
  ).toBeVisible();
  expect((await agreements.select()).data).toEqual([]);
  expect((await person.database.from("weights").select()).data).toEqual([]);
});

test("a day is saved while it is filled in", async ({ page, person, home }) => {
  void home;
  await person.database
    .from("health_agreements")
    .insert(agreement)
    .throwOnError();
  await page.goto("/");
  await expect(page.getByText("Registo de Fitness")).toBeVisible();
  await expect(page.getByText("Registo de Saúde")).toBeVisible();

  await page.goto("/fitness");
  const saved = page
    .getByRole("region", { name: "Avisos" })
    .getByText("Guardado");
  await page.getByLabel("Peso", { exact: true }).fill("7");
  await page.getByLabel("Almoço", { exact: true }).fill("Sopa");
  await expect(page.getByText("Introduz um peso em quilos")).toBeVisible();
  await expect(saved).toBeVisible();
  await page.getByLabel("Peso", { exact: true }).fill("78,1");
  await expect(page.getByLabel("Deitaste-te")).toHaveCount(0);
  await expect(async () => {
    const { data: weight } = await person.database.from("weights").select();
    const { data: meal } = await person.database.from("meals").select();
    expect(weight).toMatchObject([{ day: today(), grams: 78100 }]);
    expect(meal).toMatchObject([{ meal: "lunch", eaten: "Sopa" }]);
  }).toPass();
  await expect(saved).toBeVisible();
  expect(await findProblems(page)).toEqual([]);

  await page.reload();
  await expect(page.getByLabel("Peso", { exact: true })).toHaveValue("78,1");
  await expect(page.getByLabel("Almoço", { exact: true })).toHaveValue("Sopa");
  await page.getByLabel("Almoço", { exact: true }).fill("");
  await expect(async () => {
    const { data } = await person.database.from("meals").select();
    expect(data).toEqual([]);
  }).toPass();

  // Another day has its own fields.
  await page.getByRole("link", { name: "Semana anterior" }).click();
  await expect(page).toHaveURL(`/fitness?day=${addDays(today(), -7)}`);
  await expect(page.getByLabel("Peso", { exact: true })).toHaveValue("");
  await page.getByRole("main").getByRole("link", { name: "Hoje" }).click();
  await expect(page.getByLabel("Peso", { exact: true })).toHaveValue("78,1");

  // The night is in the other module.
  await page.goto("/health");
  await expect(page.getByLabel("Peso", { exact: true })).toHaveCount(0);
  await page.getByLabel("Deitaste-te").fill("23:30");
  await page.getByLabel("Acordaste").fill("07:00");
  await expect(page.getByText("7 h 30 min")).toBeVisible();
  await page.getByRole("radio", { name: "4" }).check();
  await expect(async () => {
    const { data } = await person.database.from("nights").select();
    expect(data).toMatchObject([
      { day: today(), bed_at: "23:30:00", woke_at: "07:00:00", rested: 4 },
    ]);
  }).toPass();
  await expect(saved).toBeVisible();
  expect(await findProblems(page)).toEqual([]);

  // The weight and the night are there, and the lunch was deleted.
  await page.goto("/");
  const toLog = page
    .getByRole("listitem")
    .filter({ hasText: /Registo de (Fitness|Saúde)/ });
  await expect(toLog).toHaveCount(1);
  await expect(toLog).toContainText("Comida");
  await person.database
    .from("meals")
    .insert({ day: today(), meal: "lunch", eaten: "Sopa" })
    .throwOnError();
  await page.reload();
  await expect(toLog).toHaveCount(0);
  await expect(page.getByText("peso médio")).toBeVisible();
  await expect(page.getByText("sono médio")).toBeVisible();
});

test("Início asks only on the days the person chose", async ({
  page,
  person,
  home,
}) => {
  void home;
  const { database } = person;
  await database.from("health_agreements").insert(agreement).throwOnError();
  const weekday = findWeekday(today());
  const other = weekdays.find((one) => one !== weekday)!;
  const toLog = page
    .getByRole("listitem")
    .filter({ hasText: /Registo de (Fitness|Saúde)/ });

  await page.goto("/account");
  await page.getByRole("button", { name: "Gerir" }).first().click();
  const window = page.getByRole("dialog");
  const choose = (track: string, often: string) =>
    window.getByLabel(`Frequência: ${track}`).selectOption(often);
  const days = (track: string) =>
    window.getByRole("checkbox", { name: new RegExp(`^${track}, `) });
  await choose("Treinos", "Alguns dias");
  await days("Treinos").nth(weekdays.indexOf(weekday)).check();
  await choose("Peso", "Quando acontece");
  await choose("Comida", "Quando acontece");
  await choose("Sono", "Quando acontece");
  await choose("Sono", "Alguns dias");
  await days("Sono").nth(weekdays.indexOf(other)).check();
  expect(await findProblems(page)).toEqual([]);
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  const { data } = await database.from("health_agreements").select().single();
  expect(data!.ask_on.toSorted()).toEqual([
    `sleep-${other}`,
    `workouts-${weekday}`,
  ]);

  await page.goto("/");
  await expect(toLog).toContainText("Treinos");
  await expect(toLog).not.toContainText("Sono");
  await database
    .from("workouts")
    .insert({ day: today(), name: "Corrida", minutes: 30 })
    .throwOnError();
  await page.reload();
  await expect(page.getByText("Corrida")).toBeVisible();
  await expect(toLog).toHaveCount(0);
});

test("a workout is added, changed and deleted", async ({
  page,
  person,
  home,
}) => {
  void home;
  await person.database
    .from("health_agreements")
    .insert(agreement)
    .throwOnError();

  // From the window of the whole app, which starts on the open module.
  await page.goto("/fitness/workouts");
  await expect(page.getByText("Ainda sem treinos")).toBeVisible();
  await page
    .getByRole("button", { name: "Adicionar", exact: true })
    .filter({ visible: true })
    .click();
  const window = page.getByRole("dialog");
  await window.getByLabel("Treino").last().fill("Corrida");
  await window.getByLabel("Duração").fill("muito");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window.getByRole("alert")).toContainText("Introduz os minutos");
  expect(await findProblems(page)).toEqual([]);
  await window.getByLabel("Duração").fill("35");
  await page.keyboard.press("Enter");
  await expect(window).toHaveCount(0);

  await page.getByRole("button", { name: /^Corrida/ }).click();
  await window.getByLabel("Duração").fill("90");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Corrida/ })).toContainText(
    "1 h 30 min",
  );

  await page.getByRole("button", { name: /^Corrida/ }).click();
  await window.getByRole("button", { name: "Apagar" }).click();
  await page
    .getByRole("dialog", { name: "Apagar este registo?" })
    .getByRole("button", { name: "Apagar" })
    .click();
  await expect(page.getByText("Ainda sem treinos")).toBeVisible();
});

test("a pain and a medicine show on the day and on Bem-estar", async ({
  page,
  person,
  home,
}) => {
  void home;
  await person.database
    .from("health_agreements")
    .insert(agreement)
    .throwOnError();
  await page.goto("/health");
  const window = page.getByRole("dialog");

  await page.getByRole("button", { name: "Adicionar dor" }).click();
  await window.getByLabel("Onde").fill("Costas");
  await window.getByLabel("Intensidade").selectOption("3");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  await page.getByRole("button", { name: "Adicionar medicação" }).click();
  await window.getByLabel("Medicamento").fill("Vitamina D");
  await window.getByLabel("Hora").fill("09:00");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);

  await page.goto("/health/wellbeing");
  await expect(page.getByRole("button", { name: /^Costas/ })).toContainText(
    "3 de 10",
  );
  await expect(page.getByRole("button", { name: /^Vitamina D/ })).toContainText(
    "09:00",
  );
});

test("every page has room for a finger and for large text", async ({
  page,
  person,
  home,
}) => {
  void home;
  const { database } = person;
  await database.from("health_agreements").insert(agreement).throwOnError();
  const days = [0, -1, -7, -8].map((count) => addDays(today(), count));
  const all = { note: "Depois de estar sentado muito tempo" };
  await Promise.all([
    database
      .from("weights")
      .insert(days.map((day, index) => ({ day, grams: 78000 + index * 300 })))
      .throwOnError(),
    database
      .from("nights")
      .insert(
        days.map((day) => ({
          day,
          bed_at: "23:15",
          woke_at: "06:50",
          rested: 3,
        })),
      )
      .throwOnError(),
    database
      .from("meals")
      .insert(days.map((day) => ({ day, meal: "lunch", eaten: "Arroz" })))
      .throwOnError(),
    database
      .from("workouts")
      .insert(
        days.map((day) => ({ ...all, day, name: "Corrida", minutes: 95 })),
      )
      .throwOnError(),
    database
      .from("pains")
      .insert(days.map((day) => ({ ...all, day, name: "Costas", score: 10 })))
      .throwOnError(),
    database
      .from("medicines")
      .insert(
        days.map((day) => ({
          ...all,
          day,
          name: "Vitamina D",
          taken_at: "09:00",
        })),
      )
      .throwOnError(),
  ]);

  for (const address of [
    "/fitness",
    "/health",
    "/fitness/weight",
    "/fitness/food",
    "/fitness/workouts",
    "/health/wellbeing",
    "/account",
  ]) {
    await page.goto(address);
    expect(await findProblems(page), address).toEqual([]);
    expect(await findBadBoxes(page, 44), address).toEqual([]);
    await page.addStyleTag({ content: "html { font-size: 200% }" });
    expect(await findBadBoxes(page, 44), address).toEqual([]);
  }
});

test("what fails to save says so until it is saved", async ({
  page,
  person,
  home,
}) => {
  void home;
  await person.database
    .from("health_agreements")
    .insert(agreement)
    .throwOnError();
  await page.reload();
  await page.getByRole("main").getByRole("link", { name: "Fitness" }).click();
  await expect(page).toHaveURL("/fitness");
  const status = page.getByRole("main").getByRole("status");
  const lunch = page.getByLabel("Almoço", { exact: true });
  const dinner = page.getByLabel("Jantar", { exact: true });
  const arrow = page.getByRole("link", { name: "Semana anterior" });
  const place = await arrow.boundingBox();

  // Only the first save fails.
  let tries = 0;
  await page.route("**/fitness", (route) =>
    route.request().method() === "POST" && ++tries === 1
      ? route.abort()
      : route.fallback(),
  );
  await lunch.fill("Arroz");
  await lunch.blur();
  await expect(status).toHaveText("Não foi guardado");
  await dinner.fill("Sopa");
  await dinner.blur();
  await expect(async () => {
    const { data } = await person.database.from("meals").select();
    expect(data).toMatchObject([{ meal: "dinner" }]);
  }).toPass();
  await expect(status).toHaveText("Não foi guardado");

  // It is tried again by itself.
  await expect(status).toBeEmpty({ timeout: 10_000 });
  const { data } = await person.database.from("meals").select();
  expect(data).toHaveLength(2);

  // The page is scrolled, so only the side counts.
  expect((await arrow.boundingBox())!.x).toBe(place!.x);

  // Nothing is lost when the page is left before the pause ends.
  await lunch.fill("Massa");
  await page.goBack();
  await expect(page).toHaveURL("/");
  await expect(async () => {
    const { data } = await person.database
      .from("meals")
      .select("eaten")
      .eq("meal", "lunch");
    expect(data).toEqual([{ eaten: "Massa" }]);
  }).toPass();

  // Closing the page asks first, and meanwhile it is saved.
  await page.goForward();
  await expect(lunch).toHaveValue("Massa");
  await lunch.fill("Peixe");
  const question = page.waitForEvent("dialog");
  const closing = page.close({ runBeforeUnload: true });
  await (await question).dismiss();
  await closing;
  await expect(
    page.getByRole("region", { name: "Avisos" }).getByText("Guardado"),
  ).toBeVisible();
});

test("a save that fails never wins over what was typed after it", async ({
  page,
  person,
  home,
}) => {
  void home;
  await person.database
    .from("health_agreements")
    .insert(agreement)
    .throwOnError();
  await page.goto("/fitness");
  const lunch = page.getByLabel("Almoço", { exact: true });

  // The first save fails only after more was typed.
  let fail = () => {};
  const isTyped = new Promise<void>((resolve) => (fail = resolve));
  let tries = 0;
  await page.route("**/fitness", async (route) => {
    if (route.request().method() !== "POST" || ++tries > 1) {
      return route.fallback();
    }
    await isTyped;
    await route.abort();
  });
  const first = page.waitForRequest((request) => request.method() === "POST");
  await lunch.fill("Arroz");
  await lunch.blur();
  await first;
  await lunch.fill("Arroz e peixe");
  fail();

  await expect(async () => {
    const { data } = await person.database.from("meals").select("eaten");
    expect(data).toEqual([{ eaten: "Arroz e peixe" }]);
  }).toPass({ timeout: 10_000 });
});

test("the add window starts with the day that is open", async ({
  page,
  person,
  home,
}) => {
  void home;
  await person.database
    .from("health_agreements")
    .insert(agreement)
    .throwOnError();
  const add = page
    .getByRole("button", { name: "Adicionar", exact: true })
    .filter({ visible: true });
  const day = page.getByRole("dialog").getByLabel("Dia", { exact: true });
  const before = addDays(today(), -3);

  await page.goto(`/fitness?day=${before}`);
  await add.click();
  await expect(day).toHaveValue(before);
  await page.goto("/fitness");
  await add.click();
  await expect(day).toHaveValue(today());
});

test("another module in the add window shows its own form", async ({
  page,
  person,
  home,
}) => {
  void home;
  await person.database
    .from("health_agreements")
    .insert(agreement)
    .throwOnError();

  await page.goto("/fitness");
  await page
    .getByRole("button", { name: "Adicionar", exact: true })
    .filter({ visible: true })
    .click();
  const window = page.getByRole("dialog");
  await expect(window.getByLabel("Duração")).toBeVisible();
  await window.getByText("Saúde", { exact: true }).click();
  await expect(window.getByLabel("Dor", { exact: true })).toBeChecked();
  await expect(window.getByLabel("Duração")).toHaveCount(0);
});
