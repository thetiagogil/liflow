import type { Page } from "@playwright/test";
import { addDays, today } from "@/shared/utils/date";
import { findBadBoxes, findProblems } from "./checks";
import { expect, test } from "./person";

test.beforeEach(({ home }) => home);

const notice = (page: Page) => page.getByRole("region", { name: "Avisos" });
const undo = (page: Page) =>
  notice(page).getByRole("button", { name: "Anular" });

test("a habit that was ticked by mistake is undone", async ({
  page,
  person,
}) => {
  const { database } = person;
  await database
    .from("habits")
    .insert({ name: "Ler", times: 7 })
    .throwOnError();
  await page.goto("/");
  const habit = page.getByRole("checkbox", { name: /^Ler/ });
  await habit.check();
  await expect(notice(page)).toContainText("Guardado");
  expect(await findProblems(page)).toEqual([]);

  await undo(page).click();
  await expect(habit).not.toBeChecked();
  await expect(undo(page)).toHaveCount(0);
  expect((await database.from("habit_ticks").select()).data).toEqual([]);

  // What can't be undone says so, and stays.
  await habit.check();
  await expect(undo(page)).toBeVisible();
  await page.route("**/*", (route) =>
    route.request().method() === "POST" ? route.abort() : route.fallback(),
  );
  await undo(page).click();
  await expect(notice(page)).toContainText("Não foi possível anular");
  await expect(habit).toBeChecked();

  // A tick that fails takes the notice away.
  await habit.click();
  await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
  await expect(notice(page).getByText("Não foi")).toHaveCount(0);
});

test("the night goes back to what it was, also from another page", async ({
  page,
  person,
}) => {
  const { database } = person;
  await database
    .from("health_agreements")
    .insert({ text_version: 1, tracks: ["weight", "sleep"] })
    .throwOnError();
  await database
    .from("nights")
    .insert({ day: today(), bed_at: "23:30", woke_at: "07:00", rested: 3 })
    .throwOnError();
  const readNight = async () =>
    (await database.from("nights").select("woke_at, rested")).data;

  await page.goto("/health");
  await page.getByRole("radio", { name: "5" }).check();
  await undo(page).click();
  await expect(page.getByRole("radio", { name: "3" })).toBeChecked();
  await expect.poll(readNight).toEqual([{ woke_at: "07:00:00", rested: 3 }]);

  // The chosen one, tapped again, is cleared. That can be undone too.
  await page.getByRole("radio", { name: "3" }).click();
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  await expect.poll(readNight).toEqual([{ woke_at: "07:00:00", rested: null }]);
  await undo(page).click();
  await expect(page.getByRole("radio", { name: "3" })).toBeChecked();
  await expect.poll(readNight).toEqual([{ woke_at: "07:00:00", rested: 3 }]);
  await page.getByRole("radio", { name: "3" }).press("ArrowRight");
  await expect(page.getByRole("radio", { name: "4" })).toBeChecked();
  await undo(page).click();
  await expect.poll(readNight).toEqual([{ woke_at: "07:00:00", rested: 3 }]);

  // Leaving the page doesn't take the chance away.
  await page.getByLabel("Acordaste").fill("08:15");
  await page.getByRole("link", { name: "Semana anterior" }).click();
  await expect(page).toHaveURL(`/health?day=${addDays(today(), -7)}`);
  await expect(undo(page)).toBeVisible();
  await expect.poll(readNight).toEqual([{ woke_at: "08:15:00", rested: 3 }]);
  await undo(page).click();
  await expect.poll(readNight).toEqual([{ woke_at: "07:00:00", rested: 3 }]);
  await page.getByRole("main").getByRole("link", { name: "Hoje" }).click();
  await expect(page.getByLabel("Acordaste")).toHaveValue("07:00");
});

test("all that was typed in a field is undone at once", async ({
  page,
  person,
}) => {
  const { database } = person;
  await database
    .from("health_agreements")
    .insert({ text_version: 1, tracks: ["food"] })
    .throwOnError();
  const readMeals = async () =>
    (await database.from("meals").select("eaten")).data;

  await page.goto("/fitness");
  const lunch = page.getByLabel("Almoço", { exact: true });
  await lunch.fill("So");
  await expect.poll(readMeals).toEqual([{ eaten: "So" }]);
  await lunch.fill("Sopa");
  await expect.poll(readMeals).toEqual([{ eaten: "Sopa" }]);
  await undo(page).click();
  await expect(lunch).toHaveValue("");
  await expect.poll(readMeals).toEqual([]);
});

test("the cost comes back with the tick of a list", async ({
  page,
  person,
}) => {
  const { database } = person;
  const { data: list } = await database
    .from("lists")
    .insert({ kind: "general", name: "Casa" })
    .select("id")
    .single()
    .throwOnError();
  await database
    .from("list_items")
    .insert({
      list_id: list.id,
      name: "Tapete",
      is_done: true,
      real_cents: 3990,
    })
    .throwOnError();
  await page.goto(`/finance/lists/${list.id}`);
  const tick = page.getByLabel("Tapete, feito");
  await tick.uncheck();
  await undo(page).click();
  await expect(tick).toBeChecked();
  await expect(page.getByRole("button", { name: /^Tapete/ })).toContainText(
    "39,90 €",
  );
});

test("a day without expenses and a payment that was skipped come back", async ({
  page,
  person,
}) => {
  const { database } = person;
  const { data: account } = await database
    .from("accounts")
    .insert({ name: "Banco", kind: "bank", starting_cents: 10000 })
    .select("id")
    .single()
    .throwOnError();
  await database
    .from("repeats")
    .insert({
      kind: "expense",
      name: "Ginásio",
      cents: 2990,
      account_id: account.id,
      every: "month",
      starts_on: today(),
      next_on: today(),
    })
    .throwOnError();

  await page.goto("/");
  const main = page.getByRole("main");
  const window = page.getByRole("dialog");
  for (const [row, button] of [
    [/^Despesas/, "Sem despesas hoje"],
    [/^Ginásio/, "Ignorar desta vez"],
  ] as const) {
    const task = main.getByRole("button", { name: row });
    await task.click();
    await window.getByRole("button", { name: button }).click();
    await expect(window).toHaveCount(0);
    await expect(task).toHaveCount(0);
    await undo(page).click();
    await expect(task).toBeVisible();
  }
  expect((await database.from("quiet_days").select()).data).toEqual([]);

  await main.getByRole("button", { name: /^Ginásio/ }).click();
  await window.getByRole("button", { name: "Ignorar desta vez" }).click();
  await expect(undo(page)).toBeVisible();
  expect(await findBadBoxes(page, 44)).toEqual([]);
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  expect(await findBadBoxes(page, 44)).toEqual([]);
});
