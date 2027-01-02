import { test as base, type Page } from "@playwright/test";

let visitor = 0;

export const test = base.extend({
  page: async ({ page }, provide, testInfo) => {
    visitor += 1;
    await page.setExtraHTTPHeaders({ "x-forwarded-for": `10.1.${testInfo.workerIndex}.${visitor}` });
    await provide(page);
    if (!testInfo.config.metadata.report) return;
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.setViewportSize({ width: 360, height: Math.max(800, height) });
    await page.waitForTimeout(2000);
    await testInfo.attach("screen", { body: await page.screenshot(), contentType: "image/png" });
  },
});

export { expect } from "@playwright/test";

export async function logIn(page: Page, email: string, password = "test-pass-123") {
  await page.goto("/login");
  const form = page.getByRole("main");
  await form.getByLabel("Email").fill(email);
  await form.getByLabel("Password", { exact: true }).fill(password);
  await form.getByRole("button", { name: "Log in" }).click();
}
