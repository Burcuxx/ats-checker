import { messages } from "../src/messages";
import { expect, sample, test } from "./site";

const JOB_AD = "We need a developer with React, TypeScript and Kubernetes. A Bachelor's degree is required.";

for (const [fileName, name] of [
  ["Sample_SEO_CV.pdf", "PDF"],
  ["ornek_cv.docx", "DOCX"],
  ["sample_cv_en.txt", "TXT"],
]) {
  test(`reads a ${name} file without sending anything`, async ({ page, outsideRequests }) => {
    await page.getByLabel("Drag a file here or browse").setInputFiles(sample(fileName));
    await page.getByRole("button", { name: "Scan my CV" }).click();

    await expect(page.getByRole("heading", { name: "ATS report" })).toBeFocused();
    await expect(page.getByRole("tab", { name: "Action plan" })).toHaveAttribute("aria-selected", "true");
    expect(outsideRequests).toEqual([]);
  });
}

test("compares pasted text with a job ad", async ({ page }) => {
  await page.getByText("Paste text").click();
  await page.getByRole("textbox", { name: "Your CV" }).fill("Ada Lane\nEXPERIENCE\n• Built 4 apps with React and TypeScript");
  await page.getByRole("textbox", { name: "Job description" }).fill(JOB_AD);
  await page.getByRole("button", { name: "Scan my CV" }).click();
  await page.getByRole("tab", { name: "Job match" }).click();

  const panel = page.getByRole("tabpanel", { name: "Job match" });
  const keywordsUnder = (heading: string) =>
    panel.getByRole("heading", { name: heading }).locator("xpath=following-sibling::ul[1]").getByRole("listitem");
  await expect(keywordsUnder("Missing (1)")).toHaveText(["Kubernetes"]);
  await expect(keywordsUnder("Found (2)")).toHaveText(["TypeScript", "React"]);
});

test("explains that a damaged file cannot be read", async ({ page }) => {
  await page
    .getByLabel("Drag a file here or browse")
    .setInputFiles({ name: "cv.pdf", mimeType: "application/pdf", buffer: Buffer.from("not a PDF") });
  await page.getByRole("button", { name: "Scan my CV" }).click();
  await expect(page.getByText(messages.form.errors.unreadable)).toBeVisible();
});
