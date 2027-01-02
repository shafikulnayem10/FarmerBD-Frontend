import { defineConfig, devices } from "@playwright/test";

const APP_URL = "http://localhost:3100";
const BACKEND_URL = "http://localhost:4100";

export default defineConfig({
  testDir: "./tests",
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: APP_URL,
    channel: "chrome",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [{ name: "phone", use: { ...devices["Desktop Chrome"], viewport: { width: 360, height: 800 } } }],
  webServer: [
    {
      command: "node tests/mock-backend.mjs",
      url: `${BACKEND_URL}/api/health`,
    },
    {
      command: "npm run build && npx next start -p 3100",
      url: `${APP_URL}/login`,
      timeout: 300_000,
      env: {
        BACKEND_URL,
        BETTER_AUTH_URL: APP_URL,
        BETTER_AUTH_SECRET: "test-only-placeholder-not-a-real-secret-0000",
      },
    },
  ],
});
