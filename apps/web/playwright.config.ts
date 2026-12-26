import { defineConfig } from "@playwright/test";

/** Tests the exported site in out/, so run `npm run build` first. */
export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  // Uses the installed Chrome instead of downloading a browser
  use: { channel: "chrome", trace: "retain-on-failure" },
});
