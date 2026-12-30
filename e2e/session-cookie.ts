import type { BrowserContext } from "@playwright/test";

/** The session as the app keeps it in its cookie. */
export async function readSession(context: BrowserContext) {
  const cookies = await context.cookies();
  const cookie = cookies.find(({ name }) => name.endsWith("auth-token"));
  if (!cookie) throw new Error("There is no session cookie.");

  const text = cookie.value.replace("base64-", "");
  const content = JSON.parse(Buffer.from(text, "base64url").toString());
  return { cookie, content };
}

export async function writeSession(
  context: BrowserContext,
  { cookie, content }: Awaited<ReturnType<typeof readSession>>,
) {
  const text = Buffer.from(JSON.stringify(content)).toString("base64url");
  await context.addCookies([{ ...cookie, value: `base64-${text}` }]);
}
