import type { Locator, Page } from "@playwright/test";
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
  person,
}) => {
  await person.database
    .from("habits")
    .insert({ name: "Ler", times: 7 })
    .throwOnError();
  await page.goto("/habits");
  await page.getByRole("button", { name: "Editar: Ler" }).click();
  const window = page.getByRole("dialog");
  const question = page.getByRole("dialog", { name: "Apagar o hábito?" });
  const bin = window.getByRole("button", { name: "Apagar" });
  await window.getByLabel("Hábito").fill("Ler mais");

  await bin.click();
  await expect(question).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(1);
  await expect(window.getByLabel("Hábito")).toBeHidden();
  expect(await findProblems(page)).toEqual([]);
  expect(await findBadBoxes(page, 44)).toEqual([]);

  // Three ways back, and none of them closes the window.
  await question.getByRole("button", { name: "Cancelar" }).click();
  await expect(window.getByLabel("Hábito")).toHaveValue("Ler mais");
  await expect(bin).toBeFocused();
  await bin.click();
  await question.getByRole("button", { name: "Voltar" }).click();
  await expect(window.getByLabel("Hábito")).toBeVisible();
  await bin.click();
  await expect(question).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(window.getByLabel("Hábito")).toHaveValue("Ler mais");

  await bin.click();
  await question.getByRole("button", { name: "Apagar" }).click();
  await expect(page.getByText("Ainda sem hábitos")).toBeVisible();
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

test("the soft edges of a window cover no field at the start or the end", async ({
  page,
  person,
}) => {
  await person.database
    .from("accounts")
    .insert({ name: "Conta à ordem", kind: "bank" })
    .throwOnError();
  await page.setViewportSize({
    width: page.viewportSize()!.width,
    height: 600,
  });
  await page.goto("/finance");
  await page
    .getByRole("button", { name: "Adicionar", exact: true })
    .filter({ visible: true })
    .click();
  const window = page.getByRole("dialog");
  const box = async (part: Locator) => (await part.boundingBox())!;

  const title = await box(window.getByRole("heading", { name: "Adicionar" }));
  const first = await box(
    window.getByRole("group", { name: "Onde queres adicionar" }),
  );
  const edge = window.locator("[data-window-edge]");
  const edgeAtStart = await box(edge);
  expect(edgeAtStart.y).toBeCloseTo(title.y + title.height, 0);
  expect(edgeAtStart.y + edgeAtStart.height).toBeLessThanOrEqual(first.y);

  await window.getByLabel("Valor").hover();
  await page.mouse.wheel(0, 2000);
  const note = window.getByLabel("Nota");
  await expect(note).toBeInViewport({ ratio: 1 });
  await expect
    .poll(async () => {
      const last = await box(note);
      const buttons = await box(window.locator("[data-form-actions]"));
      return buttons.y - (last.y + last.height);
    })
    .toBeGreaterThanOrEqual(20);
  // It stays under the title, so that no field shows above it.
  expect((await box(edge)).y).toBeCloseTo(edgeAtStart.y, 0);
});

test("no value is cut, also in fields side by side", async ({
  page,
  person,
}) => {
  await person.database
    .from("accounts")
    .insert({ name: "Cartão refeição", kind: "bank" })
    .throwOnError();
  await person.database
    .from("vaccines")
    .insert({ day: today(), name: "Gripe", next_on: addDays(today(), 365) })
    .throwOnError();
  const window = page.getByRole("dialog");

  await page.goto("/finance");
  await page
    .getByRole("button", { name: "Adicionar", exact: true })
    .filter({ visible: true })
    .click();
  await expect(window.getByLabel("Conta")).toBeVisible();
  expect(await findCutValues(page)).toEqual([]);

  await page.goto("/health/appointments");
  await page.getByRole("button", { name: /^Médico de família/ }).click();
  await expect(window.getByLabel("Dia")).toBeVisible();
  expect(await findCutValues(page)).toEqual([]);

  await page.goto("/health/vaccines");
  await page
    .getByRole("button", { name: /^Gripe/ })
    .first()
    .click();
  await expect(window.getByLabel(/^Próxima dose/)).toBeVisible();
  expect(await findCutValues(page)).toEqual([]);
});

/** What is written in the fields of a window without room for it. */
function findCutValues(page: Page) {
  return page.getByRole("dialog").evaluate((window) =>
    [
      ...window.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
        "input:not([type=hidden], [type=checkbox], [type=radio]), select",
      ),
    ]
      .map((field) => {
        const style = getComputedStyle(field);
        const pen = document.createElement("canvas").getContext("2d")!;
        pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const isDate = field.type === "date";
        const text =
          field instanceof HTMLSelectElement
            ? (field.selectedOptions[0]?.text ?? "")
            : isDate
              ? "00/00/0000"
              : field.value;
        // The browser adds a sign to a date, and some space around its parts.
        const needed = pen.measureText(text).width + (isDate ? 28 : 0);
        const room =
          field.clientWidth -
          parseFloat(style.paddingLeft) -
          parseFloat(style.paddingRight);
        return { text, isCut: needed > room };
      })
      .filter(({ isCut }) => isCut)
      .map(({ text }) => text),
  );
}
