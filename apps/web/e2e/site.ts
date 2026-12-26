import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { test as base, type Page } from "@playwright/test";
import { SITE_URL } from "../src/lib/metadata";

const SITE_FILES = join(__dirname, "../out");

export const sample = (fileName: string) => join(__dirname, "../../../samples", fileName);

/**
 * Serves the exported site at its real address, because Google Analytics only runs there. Nothing reaches the
 * network: every request to another site is recorded and gets an empty answer.
 */
async function serveSite(page: Page): Promise<URL[]> {
  const outsideRequests: URL[] = [];
  await page.context().route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (!url.href.startsWith(SITE_URL)) {
      outsideRequests.push(url);
      return route.fulfill({ contentType: "text/javascript", body: "" });
    }
    const path = join(SITE_FILES, decodeURIComponent(url.pathname.slice(new URL(SITE_URL).pathname.length)));
    if (!existsSync(path)) return route.fulfill({ status: 404 });
    return route.fulfill({ path: statSync(path).isDirectory() ? join(path, "index.html") : path });
  });
  return outsideRequests;
}

/** Opens the home page before every test. `outsideRequests` grows with each request to another site. */
export const test = base.extend<{ outsideRequests: URL[] }>({
  outsideRequests: [
    async ({ page }, use) => {
      const outsideRequests = await serveSite(page);
      await page.goto(`${SITE_URL}/`);
      await use(outsideRequests);
    },
    { auto: true },
  ],
});

export { expect } from "@playwright/test";
