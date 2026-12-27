import { expect, test } from "./site";
import { SITE_URL } from "../src/lib/site";

const QUESTION = "Can we count your visit?";

test("loads Google Analytics only after consent, and remembers it", async ({ page, outsideRequests }) => {
  const question = page.getByRole("region", { name: QUESTION });
  await expect(question).toBeVisible();
  expect(outsideRequests).toEqual([]);

  await question.getByRole("button", { name: "Accept" }).click();
  await expect(question).toBeHidden();
  await expect.poll(() => outsideRequests.map(({ host }) => host)).toEqual(["www.googletagmanager.com"]);

  await page.reload();
  await expect.poll(() => outsideRequests.length).toBe(2);
  await expect(question).toBeHidden();
});

test("stays silent after a rejection", async ({ page, outsideRequests }) => {
  const question = page.getByRole("region", { name: QUESTION });
  await question.getByRole("button", { name: "Reject" }).click();
  await page.reload();
  // Once the menu opens, the page is interactive and has read the choice
  const themeButton = page.getByRole("button", { name: "Theme" });
  await themeButton.click();
  await expect(themeButton).toHaveAttribute("aria-expanded", "true");
  await expect(question).toBeHidden();
  expect(outsideRequests).toEqual([]);
});

test("deletes the cookies when consent is withdrawn", async ({ page, context }) => {
  const question = page.getByRole("region", { name: QUESTION });
  await question.getByRole("button", { name: "Accept" }).click();
  // Google Analytics itself is not loaded here, so its cookie is set by hand
  await context.addCookies([{ name: "_ga", value: "1", domain: `.${new URL(SITE_URL).hostname}`, path: "/" }]);

  await page.getByRole("button", { name: "Cookie settings" }).click();
  await expect(question).toBeFocused();
  await question.getByRole("button", { name: "Reject" }).click();
  await expect(page.getByRole("button", { name: "Cookie settings" })).toBeFocused();
  expect(await context.cookies()).toEqual([]);
});
