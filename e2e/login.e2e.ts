import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { logIn } from "./log-in";
import { readSession, writeSession } from "./session-cookie";

const password = "liflow-local";

test("every page goes to login without a session", async ({ page }) => {
  for (const address of ["/", "/components", "/does-not-exist"]) {
    await page.goto(address);
    await expect(page).toHaveURL("/login");
  }
});

test("a made-up session does not open the app", async ({ page, context }) => {
  await logIn(page, "ana@example.com", password);
  await expect(page).toHaveURL("/");

  // Same session, but with another person's id written into it.
  const session = await readSession(context);
  const { content } = session;
  const [header, claims, signature] = content.access_token.split(".");
  const changedClaims = Buffer.from(
    Buffer.from(claims, "base64url")
      .toString()
      .replaceAll("000000000001", "000000000002"),
  ).toString("base64url");
  content.access_token = [header, changedClaims, signature].join(".");
  await writeSession(context, session);

  await page.goto("/");
  await expect(page).toHaveURL("/login");
});

test("logs in, stays in after closing the browser, and logs out", async ({
  page,
  context,
  browser,
}) => {
  await logIn(page, "ana@example.com", password);
  await expect(page).toHaveURL("/");

  // A browser forgets the cookies without an end date when it closes.
  const state = await context.storageState();
  const kept = state.cookies.filter(({ expires }) => expires > 0);
  const reopened = await browser.newContext({
    storageState: { ...state, cookies: kept },
  });
  const again = await reopened.newPage();
  await again.goto("/login");
  await expect(again).toHaveURL("/");

  await again.getByRole("button", { name: "Conta de Ana" }).click();
  await again.getByRole("menuitem", { name: "Terminar sessão" }).click();
  await expect(again).toHaveURL("/login");
  await again.goto("/");
  await expect(again).toHaveURL("/login");
  await reopened.close();
});

test("says when the email or the password is wrong", async ({ page }) => {
  for (const email of ["ana@example.com", "nobody@example.com"]) {
    await logIn(page, email, "not-the-password");
    await expect(
      page.getByText("O e-mail ou a palavra-passe estão incorretos."),
    ).toBeVisible();
    await expect(page.getByLabel("E-mail")).toHaveValue(email);
  }
});

test("nobody can create an account", async ({ request }) => {
  process.loadEnvFile(".env.local");
  const address = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const answer = await request.post(`${address}/auth/v1/signup`, {
    headers: { apikey: key ?? "" },
    data: { email: "new@example.com", password },
  });
  expect(await answer.json()).toMatchObject({ error_code: "signup_disabled" });
});

test("renews an old session by itself", async ({ page, context }) => {
  await logIn(page, "ana@example.com", password);
  await expect(page).toHaveURL("/");

  const before = await readSession(context);
  before.content.expires_at = 1;
  await writeSession(context, before);

  await page.goto("/");
  await expect(page).toHaveURL("/");
  const after = await readSession(context);
  expect(after.content.refresh_token).not.toBe(before.content.refresh_token);
});

test("the built app knows nothing of the example people", async ({ page }) => {
  const answer = await page.goto("/login");
  await expect(
    page.getByRole("button", { name: "Iniciar sessão" }),
  ).toBeVisible();
  await expect(page.getByRole("combobox")).toHaveCount(0);

  // Everything a browser can get: the page itself, and each file it may read.
  const files = await readdir(".next/static", {
    recursive: true,
    withFileTypes: true,
  });
  const texts = await Promise.all(
    files
      .filter((file) => file.isFile())
      .map((file) => readFile(join(file.parentPath, file.name), "utf8")),
  );
  expect(texts.length).toBeGreaterThan(10);
  for (const text of [...texts, await answer!.text()]) {
    expect(text.includes(password)).toBe(false);
    expect(text.includes("ana@example.com")).toBe(false);
  }
});

test("search engines are asked not to list the app", async ({ page }) => {
  await page.goto("/login");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
});
