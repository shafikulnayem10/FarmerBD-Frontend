import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

export default defineConfig({
  ...base,
  reporter: [["list"], ["./tests/word-report.ts"]],
  metadata: { report: true },
});
