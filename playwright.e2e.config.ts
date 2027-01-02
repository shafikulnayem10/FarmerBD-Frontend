import { defineConfig, devices } from "@playwright/test";

const APP_URL = "http://localhost:3200";
const BACKEND_URL = process.env.E2E_BACKEND_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  outputDir: "test-results/e2e",
  workers: 1,
  timeout: 120_000,
  expect: { timeout: 30_000 },
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report/e2e" }]],
  use: { baseURL: APP_URL, channel: "chrome", trace: "retain-on-failure" },
  projects: [{ name: "phone", use: { ...devices["Desktop Chrome"], viewport: { width: 360, height: 800 } } }],
  webServer: {
    command: "npm run build && npx next start -p 3200",
    url: `${APP_URL}/login`,
    timeout: 300_000,
    env: {
      BACKEND_URL,
      BETTER_AUTH_URL: APP_URL,
      BETTER_AUTH_SECRET: "test-only-placeholder-not-a-real-secret-0000",
    },
  },
});
