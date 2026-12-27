import { defineConfig } from "@playwright/test";
import { BASE_PATH } from "./src/lib/site";

const SITE = `http://localhost:3001${BASE_PATH}/`;

/** Tests the pages that need a server, on the development server. The AI answers are made up, so nothing is paid for. */
export default defineConfig({
  testDir: "e2e-server",
  timeout: 60_000, // The first visit compiles the page
  use: { channel: "chrome", baseURL: SITE, trace: "retain-on-failure" },
  webServer: { command: "npm run dev", url: SITE, reuseExistingServer: true },
});
