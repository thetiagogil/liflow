import { today } from "@/shared/utils/date";
import { findBadBoxes, findProblems } from "./checks";
import { expect, test } from "./person";

test("a trip shows its cost against the budget and who owes what", async ({
  page,
  person,
  home,
}) => {
  void home;
  await person.database
    .from("accounts")
    .insert({ name: "Banco", kind: "bank", starting_cents: 50000 })
    .throwOnError();
  await person.database.from("people").insert({ name: "Rui" }).throwOnError();

  await page.goto("/finance/lists");
  await page.getByRole("button", { name: "Nova lista" }).click();
  const window = page.getByRole("dialog");
  await window.getByText("Viagem", { exact: true }).click();
  await window.getByLabel("Nome").fill("Praia");
  await window.getByLabel("Primeiro dia").fill("2027-01-22");
  await window.getByLabel("Último dia").fill("2027-01-19");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window.getByRole("alert")).toContainText("Escolhe as datas");
  await window.getByLabel("Primeiro dia").fill("2027-01-19");
  await window.getByLabel("Último dia").fill("2027-01-22");
  await window.getByLabel("Orçamento").fill("50");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  await page.getByRole("link", { name: /^Praia/ }).click();
  await expect(page.getByText("19–22 de janeiro de 2027")).toBeVisible();
  await expect(page.getByText("Ainda sem despesas")).toBeVisible();

  // One from the trip.
  await page.getByRole("button", { name: "Adicionar despesa" }).click();
  await expect(window.getByLabel("Viagem")).toHaveValue(/.+/);
  await window.getByLabel("Valor").fill("120");
  await window.getByLabel("Dividir com alguém").check();
  await window.getByLabel("Rui").check();
  await window.getByLabel("Nota").fill("Alojamento");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  await expect(page.locator("dd")).toHaveText([
    "60,00 €",
    "120,00 €",
    "50,00 €",
    "10,00 €",
  ]);
  await expect(page.getByText("Acima do orçamento")).toBeVisible();
  expect(await findProblems(page)).toEqual([]);

  // One from the add window, without a trip and then with it.
  await page
    .getByRole("button", { name: "Adicionar", exact: true })
    .filter({ visible: true })
    .click();
  await window.getByLabel("Valor").fill("5");
  await expect(window.getByLabel("Viagem")).toHaveValue("");
  await window.getByLabel("Viagem").selectOption("Praia");
  await window.getByLabel("Nota").fill("Gelado");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);
  await expect(page.locator("dd").first()).toHaveText("65,00 €");

  // The debt of the trip is settled in the trip.
  await page.getByRole("button", { name: "Acertar" }).click();
  await window.getByLabel("Valor").fill("60");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("Sem dívidas por acertar.")).toBeVisible();
  await expect(page.locator("dd").first()).toHaveText("65,00 €");
  await expect(
    page.getByRole("link", { name: /^Acerto recebido/ }),
  ).toBeVisible();

  await page.addStyleTag({ content: "html { font-size: 200% }" });
  expect(await findBadBoxes(page, 44)).toEqual([]);

  await page.getByRole("button", { name: "Apagar" }).click();
  await window.getByRole("button", { name: "Apagar" }).click();
  await expect(page).toHaveURL("/finance/lists");
  await page.goto("/finance/entries");
  await expect(page.getByRole("link", { name: /^Gelado/ })).toBeVisible();
});

test("a debt settled on Resumo is settled in its trip too", async ({
  page,
  person,
  home,
}) => {
  void home;
  const { database } = person;
  const { data: account } = await database
    .from("accounts")
    .insert({ name: "Banco", kind: "bank" })
    .select("id")
    .single()
    .throwOnError();
  const { data: rui } = await database
    .from("people")
    .insert({ name: "Rui" })
    .select("id")
    .single()
    .throwOnError();
  const { data: trip } = await database
    .from("lists")
    .insert({
      kind: "trip",
      name: "Praia",
      happens_on: today(),
      ends_on: today(),
    })
    .select("id")
    .single()
    .throwOnError();
  await database
    .rpc("save_entry", {
      in_kind: "expense",
      in_cents: 4000,
      in_day: today(),
      in_account: account.id,
      in_trip: trip.id,
      split_by: "parts",
      own_parts: 1,
      shares: [{ person: rui.id, value: 1 }],
    })
    .throwOnError();

  await page.goto("/finance");
  await page.getByRole("button", { name: "Acertar" }).click();
  const window = page.getByRole("dialog");
  await expect(window.getByLabel("Valor")).toHaveValue("20,00");
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(window).toHaveCount(0);

  await page.goto(`/finance/lists/${trip.id}`);
  await expect(page.getByText("Sem dívidas por acertar.")).toBeVisible();
});
