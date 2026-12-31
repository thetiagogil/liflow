import { expect, test } from "@playwright/test";
import { logIn } from "./log-in";

test("has what a phone needs to install it, without a session", async ({
  page,
  request,
}) => {
  await page.goto("/login");
  const address = await page.locator("link[rel=manifest]").getAttribute("href");
  const manifest = await (await request.get(address!)).json();

  expect(manifest).toMatchObject({
    name: "Liflow",
    start_url: "/",
    display: "standalone",
  });
  for (const { src, sizes } of manifest.icons) {
    const icon = await request.get(src);
    expect(icon.headers()["content-type"]).toBe("image/png");
    // The width of a PNG is written in its bytes 16 to 19.
    const width = (await icon.body()).readUInt32BE(16);
    expect(`${width}x${width}`).toBe(sizes);
  }

  // An iPhone uses its own icon.
  const apple = page.locator("link[rel=apple-touch-icon]");
  const icon = await request.get((await apple.getAttribute("href"))!);
  expect(icon.headers()["content-type"]).toBe("image/png");
});

test("says there is no connection, and comes back with it", async ({
  page,
  context,
}) => {
  await logIn(page, "ana@example.com", "liflow-local");
  await expect(page).toHaveURL("/");
  // Ready once it has kept the page and controls this window.
  await page.waitForFunction(() => navigator.serviceWorker.controller);

  await context.setOffline(true);
  const title = page.getByRole("heading", { name: "Sem ligação à Internet" });

  // Opening the app, and moving inside it.
  await page.goto("/finance");
  await expect(title).toBeVisible();
  const retry = page.getByRole("link", { name: "Tentar novamente" });
  await expect(retry).toHaveCSS("background-color", "rgb(27, 87, 214)");
  await retry.click();
  await expect(page).toHaveURL("/");
  await expect(title).toBeVisible();

  await context.setOffline(false);
  await retry.click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(title).toHaveCount(0);

  await context.setOffline(true);
  await page.getByRole("main").getByRole("link", { name: "Finanças" }).click();
  await expect(
    title.or(page.getByRole("heading", { name: "Resumo" })),
  ).toBeVisible();
});
