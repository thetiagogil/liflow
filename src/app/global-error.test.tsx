import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import GlobalError from "./global-error";

test("the last error page speaks Portuguese without the rest of the app", () => {
  const html = renderToStaticMarkup(<GlobalError retry={() => {}} />);

  expect(html).toContain('lang="pt-PT"');
  expect(html).toContain("Algo correu mal");
  expect(html).toContain("Tentar outra vez");
});
