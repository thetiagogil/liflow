import { NextIntlClientProvider } from "next-intl";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import messages from "@/shared/i18n/pt.json";
import type { ExamplePerson } from "../domain/example-people";
import { LoginForm } from "./login-form";

// It needs a server, and these tests only draw the form.
vi.mock("../actions/session", () => ({ logIn: async () => null }));

function render(examples: ExamplePerson[]) {
  return renderToStaticMarkup(
    <NextIntlClientProvider locale="pt-PT" messages={messages}>
      <LoginForm examples={examples} />
    </NextIntlClientProvider>,
  );
}

test("the example people are offered before the email, and nobody is chosen", () => {
  const html = render([
    { name: "Ana", has: "everything", email: "ana@example.com", password: "x" },
  ]);

  expect(html).toContain("Ana, com tudo preenchido");
  expect(html.indexOf("Entrar como")).toBeLessThan(html.indexOf("E-mail"));
  expect(html).toMatch(/<option value="" selected="">/);
});

test("without example people there is only the form", () => {
  expect(render([])).not.toContain("<select");
});
