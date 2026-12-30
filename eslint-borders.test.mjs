import path from "node:path";
import { ESLint } from "eslint";
import { expect, test } from "vitest";

const eslint = new ESLint();

/** Lints one line of code as if it were in `file`, and gives the border errors. */
async function borderErrors(file, code) {
  const [result] = await eslint.lintText(code, {
    filePath: path.join("src", file),
  });

  return result.messages.filter(({ ruleId }) => ruleId === "liflow/borders");
}

test.each([
  ["another module", "modules/finance/a.ts", 'import "@/modules/body/b";'],
  ["another module, short path", "modules/finance/a.ts", 'import "../body/b";'],
  [
    "another module, later",
    "modules/finance/a.ts",
    'import("@/modules/body/b");',
  ],
  [
    "another module, passed on",
    "modules/finance/a.ts",
    'export * from "@/modules/body/b";',
  ],
  [
    "the common space from a module",
    "modules/finance/a.ts",
    'import "@/features/home/b";',
  ],
  ["a page from a module", "modules/finance/a.ts", 'import "@/app/page";'],
  [
    "a page from the common space",
    "features/home/a.ts",
    'import "@/app/page";',
  ],
  [
    "a module from shared code",
    "shared/utils/a.ts",
    'import "@/modules/finance/b";',
  ],
  [
    "the common space from shared code",
    "shared/utils/a.ts",
    'import "../../features/home/b";',
  ],
  [
    "a module from a connection",
    "platform/supabase/a.ts",
    'import "@/modules/finance/b";',
  ],
])("stops importing %s", async (_name, file, code) => {
  expect(await borderErrors(file, code)).toHaveLength(1);
});

test.each([
  ["its own module", "modules/finance/lists/a.ts", 'import "../entries/b";'],
  [
    "shared code from a module",
    "modules/finance/a.ts",
    'import "@/shared/utils/b";',
  ],
  [
    "a module from the common space",
    "features/home/a.ts",
    'import "@/modules/finance/module";',
  ],
  [
    "shared code from a connection",
    "platform/supabase/a.ts",
    'import "@/shared/utils/b";',
  ],
  ["a feature from a page", "app/page.tsx", 'import "@/features/home/b";'],
  ["a package", "modules/finance/a.ts", 'import "react";'],
])("allows importing %s", async (_name, file, code) => {
  expect(await borderErrors(file, code)).toEqual([]);
});
