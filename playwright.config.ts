import { defineConfig, devices } from "@playwright/test";

const address = "http://localhost:54725";

/** Tests in a real browser, with the local database. See docs/workflow.md. */
export default defineConfig({
  testDir: "e2e",
  testMatch: "*.e2e.ts",
  // Each test that writes has its own person, so they can run side by side.
  fullyParallel: true,
  workers: 4,
  use: {
    baseURL: address,
    locale: "pt-PT",
    // Windows open at once, so a check never sees them half open.
    contextOptions: { reducedMotion: "reduce" },
  },
  projects: [
    {
      name: "phone",
      use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } },
    },
    { name: "computer", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: "npm run build && npm run start -- --port 54725",
    url: `${address}/login`,
  },
});
