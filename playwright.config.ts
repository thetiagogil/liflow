import { defineConfig, devices } from "@playwright/test";

const address = "http://localhost:54725";

/** Tests in a real browser, with the local database. See docs/workflow.md. */
export default defineConfig({
  testDir: "e2e",
  testMatch: "*.e2e.ts",
  // One at a time: both sizes change the password of the same person.
  workers: 1,
  use: { baseURL: address, locale: "pt-PT" },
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
