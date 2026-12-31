import { readFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
import { today } from "@/shared/utils/date";
import { findProblems } from "./checks";
import { logIn } from "./log-in";
import { expect, test } from "./person";

async function save(page: Page, name: string) {
  const download = page.waitForEvent("download");
  const window = page.getByRole("dialog");
  await window.getByText(name, { exact: true }).click();
  await window.getByRole("link", { name: "Exportar" }).click();
  const file = await download;

  return {
    name: file.suggestedFilename(),
    text: await readFile(await file.path(), "utf8"),
  };
}

test("a person takes everything out and deletes the account", async ({
  page,
  person,
  home,
}) => {
  void home;
  const { data: account } = await person.database
    .from("accounts")
    .insert({ name: "Banco", kind: "bank" })
    .select("id")
    .single()
    .throwOnError();
  await person.database
    .from("entries")
    .insert({
      kind: "expense",
      cents: 1860,
      happened_on: today(),
      account_id: account.id,
      note: "Almoço",
    })
    .throwOnError();

  await page.getByRole("button", { name: /^Conta de/ }).click();
  await page.getByRole("menuitem", { name: "Conta" }).click();
  await expect(page).toHaveURL("/account");
  await expect(page.getByRole("main")).toContainText(person.email);
  expect(await findProblems(page)).toEqual([]);

  await page.getByRole("button", { name: "Exportar" }).click();
  expect(await findProblems(page)).toEqual([]);
  const all = await save(page, "Todos os dados");
  expect(all.name).toBe(`liflow-${today()}.json`);
  const everything = JSON.parse(all.text);
  expect(everything.accounts).toHaveLength(1);
  expect(everything.entries[0]).toMatchObject({ cents: 1860, note: "Almoço" });
  expect(everything.categories).toHaveLength(10);

  const table = await save(page, "Movimentos");
  expect(table.name).toBe(`liflow-movimentos-${today()}.csv`);
  expect(table.text).toContain(
    `${today()};Despesa;18,60;18,60;Banco;;;;Almoço\r\n`,
  );

  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Apagar conta" }).click();
  const window = page.getByRole("dialog");
  const word = window.getByLabel("Introduz APAGAR para confirmar");
  await expect(word).toBeFocused();
  await word.fill("sim");
  await window.getByRole("button", { name: "Apagar definitivamente" }).click();
  await expect(window.getByRole("alert")).toContainText("APAGAR");
  expect(await findProblems(page)).toEqual([]);

  await word.fill("apagar");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/login");
  await page.goto("/finance");
  await expect(page).toHaveURL("/login");
  await logIn(page, person.email, person.password);
  await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
  await expect(page).toHaveURL("/login");
});
