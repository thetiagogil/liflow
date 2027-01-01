import { addDays, today } from "@/shared/utils/date";
import { findBadBoxes, findProblems } from "./checks";
import { expect, test } from "./person";

test.beforeEach(async ({ person, home }) => {
  void home;
  await person.database
    .from("health_agreements")
    .insert({ text_version: 3, tracks: ["workouts", "pains", "medicines"] })
    .throwOnError();
  await person.database
    .from("appointments")
    .insert({
      day: addDays(today(), 3),
      name: "Médico de família",
      starts_at: "10:30",
      place: "Centro de saúde",
      note: "Levar as análises e a lista da medicação. ".repeat(6).trim(),
    })
    .throwOnError();
});

test("the title and the main button stay in sight, also with large text", async ({
  page,
}) => {
  await page.goto("/health/appointments");
  await page.getByRole("button", { name: /^Médico de família/ }).click();
  const window = page.getByRole("dialog");
  const inSight = [
    window.getByRole("heading", { name: "Editar consulta" }),
    window.getByRole("button", { name: "Guardar" }),
    window.getByRole("button", { name: "Apagar" }),
    window.getByRole("button", { name: "Fechar" }),
  ];
  for (const size of ["100%", "200%"]) {
    await page.addStyleTag({ content: `html { font-size: ${size} }` });
    for (const part of inSight) {
      await expect(part).toBeInViewport({ ratio: 1 });
    }
    expect(await findProblems(page)).toEqual([]);
    expect(await findBadBoxes(page, 44)).toEqual([]);
  }

  // A long note takes more lines, and Enter still saves.
  const note = window.getByLabel("Nota");
  await note.fill("Uma nota. ".repeat(12).trim());
  const isWhole = await note.evaluate(
    (element) => element.scrollHeight <= element.clientHeight + 1,
  );
  expect(isWhole).toBe(true);
  await note.press("Enter");
  await expect(window).toHaveCount(0);
  await expect(page.getByText("Uma nota. Uma nota.").first()).toBeVisible();
});

test("the question takes the place of the form, and what was typed stays", async ({
  page,
}) => {
  await page.goto("/health/appointments");
  await page.getByRole("button", { name: /^Médico de família/ }).click();
  const window = page.getByRole("dialog");
  const question = page.getByRole("dialog", { name: "Apagar esta consulta?" });
  const bin = window.getByRole("button", { name: "Apagar" });
  await window.getByLabel("Consulta").fill("Dermatologista");

  await bin.click();
  await expect(question).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(1);
  await expect(window.getByLabel("Consulta")).toBeHidden();
  expect(await findProblems(page)).toEqual([]);
  expect(await findBadBoxes(page, 44)).toEqual([]);

  // Three ways back, and none of them closes the window.
  await question.getByRole("button", { name: "Cancelar" }).click();
  await expect(window.getByLabel("Consulta")).toHaveValue("Dermatologista");
  await expect(bin).toBeFocused();
  await bin.click();
  await question.getByRole("button", { name: "Voltar" }).click();
  await expect(window.getByLabel("Consulta")).toBeVisible();
  await bin.click();
  await expect(question).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(window.getByLabel("Consulta")).toHaveValue("Dermatologista");

  await bin.click();
  await question.getByRole("button", { name: "Apagar" }).click();
  await expect(page.getByText("Ainda sem consultas")).toBeVisible();
});

test("the add window has room for large text in every module", async ({
  page,
  person,
}) => {
  await person.database
    .from("accounts")
    .insert({ name: "Conta à ordem", kind: "bank" })
    .throwOnError();
  await page.goto("/calendar");
  await page
    .getByRole("button", { name: "Adicionar", exact: true })
    .filter({ visible: true })
    .click();
  const window = page.getByRole("dialog");
  for (const name of ["Finanças", "Fitness", "Saúde"]) {
    await window.getByText(name, { exact: true }).click();
    const save = window.getByRole("button", { name: "Guardar" });
    expect(await findBadBoxes(page, 44), name).toEqual([]);
    await expect(save).toBeInViewport({ ratio: 1 });

    // Here the choices alone can fill a phone, so the button can be below them.
    await page.addStyleTag({ content: "html { font-size: 200% }" });
    expect(await findBadBoxes(page, 44), `${name}, large`).toEqual([]);
    await save.scrollIntoViewIfNeeded();
    await expect(save).toBeInViewport({ ratio: 1 });
    await page.addStyleTag({ content: "html { font-size: 100% }" });
  }
});

test("a date is never cut, also beside a long label", async ({
  page,
  person,
}) => {
  await person.database
    .from("vaccines")
    .insert({ day: today(), name: "Gripe", next_on: addDays(today(), 365) })
    .throwOnError();
  await page.goto("/health/vaccines");
  await page
    .getByRole("button", { name: /^Gripe/ })
    .first()
    .click();
  const next = page.getByRole("dialog").getByLabel(/^Próxima dose/);

  // As wide as it would be with all the room in the world.
  const missing = await next.evaluate((element: HTMLElement) => {
    const width = element.offsetWidth;
    element.style.cssText = "position: fixed; max-width: none";
    return element.offsetWidth - width;
  });
  expect(missing).toBeLessThanOrEqual(0);
});
