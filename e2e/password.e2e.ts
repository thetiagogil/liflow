import type { APIRequestContext } from "@playwright/test";
import { logIn } from "./log-in";
import { expect, test } from "./person";

const inbox = "http://localhost:54724/api/v1";

/** The link in the newest email to this address, sent after `since`. */
async function readLink(
  request: APIRequestContext,
  email: string,
  since: Date,
): Promise<string> {
  let link: string | undefined;

  await expect(async () => {
    const list = await request.get(`${inbox}/search?query=to:${email}`);
    const { messages } = await list.json();
    expect(new Date(messages[0].Created) >= since).toBe(true);

    const message = await request.get(`${inbox}/message/${messages[0].ID}`);
    link = (await message.json()).Text.match(/http\S+verify\S+[^\s)]/)?.[0];
    expect(link).toBeDefined();
  }).toPass({ timeout: 10_000 });

  return link!;
}

test("changes a forgotten password, also from another browser", async ({
  page,
  person,
  browser,
  request,
}) => {
  const since = new Date();
  const password = `new-${since.getTime()}`;

  await page.goto("/login");
  await page
    .getByRole("link", { name: "Esqueceste-te da palavra-passe?" })
    .click();
  // Both pages have an email field, so wait for the second one.
  await expect(page).toHaveURL("/forgot-password");
  await page.getByLabel("E-mail").fill(person.email);
  await page.getByRole("button", { name: "Enviar ligação" }).click();
  await expect(
    page.getByRole("heading", { name: "Verifica o teu e-mail" }),
  ).toBeVisible();

  // On a phone, the email opens outside the installed app.
  const link = await readLink(request, person.email, since);
  const other = await browser.newContext();
  const otherPage = await other.newPage();
  await otherPage.goto(link);
  await otherPage.getByLabel("Palavra-passe").fill("short");
  await otherPage
    .getByRole("button", { name: "Guardar e iniciar sessão" })
    .click();
  await expect(
    otherPage.getByText("A palavra-passe é demasiado curta"),
  ).toBeVisible();

  await otherPage.getByLabel("Palavra-passe").fill(password);
  await otherPage
    .getByRole("button", { name: "Guardar e iniciar sessão" })
    .click();
  await expect(otherPage).toHaveURL("/");

  // The link works once.
  await otherPage.goto(link);
  await expect(otherPage.getByText("Esta ligação expirou")).toBeVisible();
  await other.close();

  await logIn(page, person.email, password);
  await expect(page).toHaveURL("/");
});

test("does not tell who has an account", async ({ page }) => {
  await page.goto("/forgot-password");
  await page.getByLabel("E-mail").fill("nobody@example.com");
  await page.getByRole("button", { name: "Enviar ligação" }).click();
  await expect(
    page.getByRole("heading", { name: "Verifica o teu e-mail" }),
  ).toBeVisible();
});
