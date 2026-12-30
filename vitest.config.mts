import { defineConfig } from "vitest/config";

export default defineConfig({
  // Reads the "@/" addresses from tsconfig.json.
  resolve: { tsconfigPaths: true },
  test: {
    // Built for Next.js, so Vitest has to load it by itself.
    server: { deps: { inline: ["next-intl"] } },
  },
});
