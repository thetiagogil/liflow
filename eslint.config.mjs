import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import { defineConfig, globalIgnores } from "eslint/config";
import { borders } from "./eslint-borders.mjs";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    files: ["src/**"],
    plugins: { liflow: { rules: { borders } } },
    rules: { "liflow/borders": "error" },
  },
  globalIgnores([".next/**", "next-env.d.ts"]),
]);
