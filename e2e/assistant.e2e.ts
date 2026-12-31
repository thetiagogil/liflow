import { addDays, today } from "@/shared/utils/date";
import { findBadBoxes, findProblems } from "./checks";
import { expect, test } from "./person";

const tracks = ["weight", "sleep", "food", "workouts", "pains", "medicines"];

type Answer = {
  result: {
    tools: { name: string }[];
    isError?: boolean;
    content: { text: string }[];
  };
};

/** Asks as an assistant does, and gives the status and the answer. */
async function ask(key: string, method: string, params: object = {}) {
  const { baseURL } = test.info().project.use;
  const response = await fetch(`${baseURL}/mcp`, {
    method: "POST",
    redirect: "manual",
    headers: {
      Authorization: `Bearer ${key}`,
      Accept: "application/json, text/event-stream",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const text = await response.text();
  // An answer comes alone, or as one line of a stream.
  const json = text.match(/^data: (.*)$/m)?.[1] ?? text;

  return {
    status: response.status,
    answer: json ? (JSON.parse(json) as Answer).result : undefined,
  };
}

async function use(key: string, name: string, values: object) {
  const { answer } = await ask(key, "tools/call", { name, arguments: values });

  return { isError: answer?.isError, text: answer!.content[0]!.text };
}

test("an assistant does only what the person allows, until it is disconnected", async ({
  page,
  person,
  home,
}) => {
  void home;
  const { database } = person;
  const card = page
    .getByRole("main")
    .locator("section")
    .filter({ hasText: "Conectores" });
  await page.goto("/account");
  await expect(page.getByText("Ainda não deste")).toBeVisible();
  await expect(card).toHaveCount(0);

  await database
    .from("health_agreements")
    .insert({ text_version: 1, tracks })
    .throwOnError();
  await database
    .from("weights")
    .insert({ day: today(), grams: 78100 })
    .throwOnError();
  await page.reload();
  await card.getByRole("button", { name: "Conectar" }).click();
  const window = page.getByRole("dialog");
  // Reading is part of it, and nothing else is chosen for the person.
  await expect(
    window.getByRole("checkbox", { checked: true, disabled: false }),
  ).toHaveCount(0);
  await expect(window.getByLabel(/^Consultar registos/)).toBeDisabled();
  await window.getByRole("button", { name: "Continuar" }).click();
  await expect(window.getByRole("alert")).toContainText(
    "é necessária a tua autorização",
  );
  expect(await findProblems(page)).toEqual([]);

  await window.getByLabel("Adicionar registos").check();
  await window.getByLabel(/^Autorizo/).check();
  await window.getByRole("button", { name: "Continuar" }).click();
  await expect(window.getByLabel("Endereço", { exact: true })).toHaveValue(
    `${test.info().project.use.baseURL}/mcp`,
  );
  const key = await window.getByLabel("Chave", { exact: true }).inputValue();
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await window.getByRole("button", { name: "Copiar: Chave" }).click();
  await expect(
    window.getByRole("button", { name: "Copiado: Chave" }),
  ).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(key);
  expect(await findProblems(page)).toEqual([]);

  // Closed, it is gone for good.
  await window.getByRole("button", { name: "Concluir" }).click();
  await expect(window).toHaveCount(0);
  await expect(card).toContainText("Conectado. Pode consultar e adicionar.");
  expect(await findBadBoxes(page, 44)).toEqual([]);
  const { data } = await database.from("assistant_keys").select().single();
  expect(JSON.stringify(data)).not.toContain(key);

  const { answer } = await ask(key, "tools/list");
  expect(answer!.tools.map(({ name }) => name)).toEqual([
    "read_logs",
    "add_logs",
    "change_logs",
    "delete_logs",
  ]);
  const read = await use(key, "read_logs", { from: today(), to: today() });
  expect(JSON.parse(read.text)).toMatchObject({
    today: today(),
    logs: { weight: [{ day: today(), kilos: 78.1 }], food: [] },
  });

  const lunch = { track: "food", day: today(), meal: "lunch" };
  await use(key, "add_logs", { logs: [{ ...lunch, eaten: "Arroz e peixe" }] });
  const again = await use(key, "add_logs", {
    logs: [{ ...lunch, eaten: "Sopa" }],
  });
  expect(again).toMatchObject({ isError: true });
  expect(again.text).toContain("There is already a log of food");
  const refused = await use(key, "delete_logs", { logs: [lunch] });
  expect(refused).toMatchObject({ isError: true });
  expect(refused.text).toContain("did not allow");
  const later = { track: "weight", day: addDays(today(), 1), kilos: 78 };
  expect(await use(key, "add_logs", { logs: [later] })).toMatchObject({
    isError: true,
  });
  await page.goto("/fitness");
  await expect(page.getByLabel("Almoço", { exact: true })).toHaveValue(
    "Arroz e peixe",
  );

  // The same key does more after the person allows it.
  await page.goto("/account");
  await card.getByRole("button", { name: "Gerir" }).click();
  await expect(window.getByLabel("Adicionar registos")).toBeChecked();
  await window.getByLabel("Alterar registos").check();
  await window.getByLabel("Apagar registos").check();
  await window.getByRole("button", { name: "Guardar" }).click();
  await expect(card).toContainText(
    "Pode consultar, adicionar, alterar e apagar.",
  );
  await use(key, "change_logs", { logs: [{ ...lunch, eaten: "Sopa" }] });
  expect((await database.from("meals").select("eaten")).data).toEqual([
    { eaten: "Sopa" },
  ]);
  await use(key, "delete_logs", { logs: [lunch] });
  expect((await database.from("meals").select()).data).toEqual([]);

  await card.getByRole("button", { name: "Gerir" }).click();
  await window.getByRole("button", { name: "Desconectar" }).click();
  await page
    .getByRole("dialog", { name: "Desconectar o Claude?" })
    .getByRole("button", { name: "Desconectar" })
    .click();
  await expect(window).toHaveCount(0);
  await expect(card.getByRole("button", { name: "Conectar" })).toBeVisible();
  expect((await ask(key, "tools/list")).status).toBe(401);
  expect((await database.from("weights").select()).data).toHaveLength(1);
});

test("without a key, the address gives nothing", async () => {
  for (const key of ["", "wrong", `liflow_${"a".repeat(43)}`]) {
    expect(await ask(key, "initialize")).toEqual({
      status: 401,
      answer: undefined,
    });
  }
});
