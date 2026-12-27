import { expect, test } from "@playwright/test";

const CV_FILE = "../../samples/Sample_SEO_CV.pdf";

test("keeps the scan of the letter page, and shows on the home page which CV it belongs to", async ({ page }) => {
  await page.goto("cover-letter/");
  await page.getByRole("button", { name: "Reject" }).click();
  await page.locator("input[type=file]").setInputFiles(CV_FILE);
  await page.getByRole("textbox", { name: "Job description" }).fill("SEO Specialist at Harbour Labs");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("button", { name: "Write my letter" })).toBeVisible();

  await page.getByRole("link", { name: "ATS Checker" }).click();
  await expect(page.getByRole("heading", { name: "Match report" })).toBeVisible();
  await expect(page.getByRole("main").getByText("Sample_SEO_CV.pdf").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Scan my CV" })).toBeHidden();

  await page.getByRole("button", { name: "Change" }).click();
  await expect(page.getByRole("button", { name: "Scan my CV" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Match report" })).toBeHidden();
});

test("sends nothing before the visitor agrees, and no contact details after that", async ({ page }) => {
  const sent: string[] = [];
  await page.route("**/api/cover-letter/", async (route) => {
    sent.push(route.request().postData() ?? "");
    await route.fulfill({ json: { letter: "Dear Hiring Manager,\n\nA made-up answer.", notInCv: [] } });
  });
  await page.goto("cover-letter/");
  await page.getByRole("button", { name: "Reject" }).click();
  await page.getByText("Paste text").click();
  await page.getByRole("textbox", { name: "Your CV" }).fill("Ada Lane\nada@example.com | 9912 3456\nEXPERIENCE\nBuilt 4 web shops with React, 2020 - 2024");
  await page.getByRole("textbox", { name: "Job description" }).fill("Frontend Developer at Harbour Labs");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Write my letter" }).click();
  await expect(page.getByText("Before we send anything")).toBeVisible();
  expect(sent).toEqual([]);

  await page.getByRole("button", { name: "Agree and continue" }).click();
  await expect(page.getByRole("textbox", { name: "Your cover letter" })).toHaveValue(/A made-up answer/);
  expect(sent).toHaveLength(1);
  expect(sent[0]).toContain("Built 4 web shops");
  expect(sent[0]).not.toMatch(/ada@|9912/);
});
