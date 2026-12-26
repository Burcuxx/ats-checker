import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import type { analyzeCvOutput, checkBulletsOutput } from "./schemas";
import { createServer } from "./server";

const CV = `Ada Lovelace
ada@example.com | +356 9912 3456 | linkedin.com/in/ada

Experience
Frontend Developer, Analytical Engines | 2021 - 2024
- Reduced page load time by 40% for 20,000 users with React
- Responsible for the website

Education
Bachelor of Computer Science, 2020

Skills
React, TypeScript, CSS`;

const JOB_AD = "We need a developer with React, Docker, FancyDB and at least 10 years of experience.";

const GUIDELINE = { id: "layout/columns", topic: "Layout", title: "Use a single column", text: "It is the safest." };
const getKnowledgeBase = vi.fn();

let client: Client;

beforeEach(async () => {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  client = new Client({ name: "test", version: "0.0.0" });
  getKnowledgeBase.mockReset().mockResolvedValue({ search: async () => [GUIDELINE] });
  await createServer(getKnowledgeBase).connect(serverSide);
  await client.connect(clientSide);
});

afterEach(() => client.close());

const call = (name: string, input: Record<string, unknown>) => client.callTool({ name, arguments: input });

async function analyze(input: Record<string, unknown>) {
  const { structuredContent } = await call("analyze_cv", input);
  return structuredContent as z.output<typeof analyzeCvOutput>;
}

async function check(input: Record<string, unknown>) {
  const { structuredContent } = await call("check_bullets", input);
  return (structuredContent as z.output<typeof checkBulletsOutput>).bullets;
}

const issueIds = (bullet: { issues: { id: string }[] }) => bullet.issues.map(({ id }) => id);

it("offers its tools as read-only", async () => {
  const { tools } = await client.listTools();
  expect(tools.map(({ name }) => name)).toEqual(["analyze_cv", "check_bullets", "search_guidelines"]);
  expect(tools.every(({ annotations }) => annotations?.readOnlyHint)).toBe(true);
});

describe("analyze_cv", () => {
  it("explains what is weak", async () => {
    const { actionPlan, weakBullets } = await analyze({ cvText: CV });
    expect(actionPlan.length).toBeGreaterThan(0);
    expect(weakBullets.map(({ text }) => text)).toEqual(["Responsible for the website"]);
    expect(issueIds(weakBullets[0])).toContain("weak");
  });

  it("compares the CV with a job ad only when there is one", async () => {
    const withoutAd = await analyze({ cvText: CV });
    expect(withoutAd.keywords).toBeNull();
    expect(withoutAd.requirements).toBeNull();

    const withAd = await analyze({ cvText: CV, jobAd: JOB_AD });
    expect(withAd.keywords).toMatchObject({
      found: ["React"],
      missing: ["Docker"],
      other: [{ name: "FancyDB", inCv: false }],
    });
    expect(withAd.requirements?.map(({ status }) => status)).toContain("miss");
  });

  it("also sends the result as text, for clients that cannot read structured results", async () => {
    const { content, structuredContent } = await call("analyze_cv", { cvText: CV });
    expect(content).toHaveLength(1);
    expect(content[0].type === "text" && JSON.parse(content[0].text)).toEqual(structuredContent);
  });

  it("lowers only the overall score when the CV does not fit the ad", async () => {
    const withoutAd = await analyze({ cvText: CV });
    const withAd = await analyze({ cvText: CV, jobAd: "Truck driver with Kubernetes, Docker and Terraform." });
    expect(withAd.score).toBeLessThan(withoutAd.score);
    expect(withAd.subscores).toEqual({ ...withoutAd.subscores, keywords: 0 });
  });

  it("tells the assistant when the CV is not in English", async () => {
    const german =
      "Ich habe ein Team geleitet und mit den Kunden für die Planung gearbeitet. Ich war für das Budget und die Berichte zuständig.";
    expect((await analyze({ cvText: german })).isEnglish).toBe(false);
    expect((await analyze({ cvText: CV })).isEnglish).toBe(true);
  });

  it("treats an empty job ad as no job ad", async () => {
    expect((await analyze({ cvText: CV, jobAd: "" })).keywords).toBeNull();
  });

  it.each([
    ["empty", "   "],
    ["too long", "word ".repeat(10_001)],
    ["not plain text", `Photo: ${"A".repeat(1001)}`],
  ])("rejects a CV that is %s", async (_, cvText) => {
    const { isError, content } = await call("analyze_cv", { cvText });
    expect(isError).toBe(true);
    expect(content[0]).toMatchObject({ text: expect.stringContaining("cvText") });
  });
});

describe("check_bullets", () => {
  it("keeps the order and accepts strong bullets", async () => {
    const [strong, weak] = await check({
      bullets: ["Reduced page load time by 40% for 20,000 users", "Responsible for the website"],
    });
    expect(issueIds(strong)).toEqual([]);
    expect(issueIds(weak)).toEqual(expect.arrayContaining(["noNumber", "weak"]));
  });

  it.each(["- ", "• ", "* ", "1. ", "2) "])('ignores the list mark "%s"', async (mark) => {
    const [strong, weak] = await check({
      bullets: [`${mark}Reduced page load time by 40% for 20,000 users`, `${mark}Led the redesign of the public website`],
    });
    expect(issueIds(strong)).toEqual([]);
    expect(issueIds(weak)).toEqual(["noNumber"]);
  });
});

describe("search_guidelines", () => {
  it("returns the advice that was found", async () => {
    const { structuredContent } = await call("search_guidelines", { query: "Are two columns ok?" });
    expect(structuredContent).toEqual({ guidelines: [GUIDELINE] });
  });

  it("tells the assistant what to do when the search cannot start", async () => {
    getKnowledgeBase.mockRejectedValue(new Error("The search model is missing"));
    const { isError, content } = await call("search_guidelines", { query: "Are two columns ok?" });
    expect(isError).toBe(true);
    expect(content[0]).toMatchObject({ text: expect.stringContaining("The search model is missing") });
  });

  it("is the only tool that needs the search model", async () => {
    await analyze({ cvText: CV });
    await check({ bullets: ["Led a team"] });
    expect(getKnowledgeBase).not.toHaveBeenCalled();
  });
});
