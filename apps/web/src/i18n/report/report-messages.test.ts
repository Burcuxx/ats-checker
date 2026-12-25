import { describe, expect, it } from "vitest";
import { analyzeCv, type Check, type CvDocument, type MissingRequirement, type Requirement } from "@/lib/analyzer";
import { LOCALES } from "..";
import { formatFileSize, formatPercent } from "./format";
import { describeCheck, describeFix, describeRequirement, REPORT_MESSAGES } from ".";

const bullets = (line: string) => `Experience\n${`- ${line}\n`.repeat(4)}`;
const file = { name: "cv.pdf", size: 3_000_000, extension: "pdf" };
const goodText = `Summary\nada@example.com +90 555 123 45 67 linkedin.com/in/ada\n${bullets("Built 3 tools for 40 users in 2021")}\nEducation\n2015\nSkills\nReact ${"word ".repeat(300)}`;

// Together these cover every check
const CHECKS: Check[] = [
  { text: goodText, file: { ...file, name: "Ada_CV.pdf", size: 1000 }, pageCount: 1, imageCount: 0, tableCount: 0, layout: { twoColumns: false, wideGapRatio: 0 } },
  { text: bullets("Responsible for things"), file, pageCount: 4, imageCount: 1, tableCount: 2, layout: { twoColumns: true, wideGapRatio: 0.5 } },
  { text: "📌".repeat(5) + "word ".repeat(1300), file: { ...file, extension: "txt" }, layout: { twoColumns: false, wideGapRatio: 0.2 } },
  { text: "built led increased managed 20% 30% 40% " + "word ".repeat(60), file: null, layout: { twoColumns: false, wideGapRatio: 0.5 } },
].flatMap((document) => analyzeCv(document).checks);

const MISSING: MissingRequirement[] = [
  { id: "years", status: "miss", needed: 5, found: 2.5 },
  { id: "degree", status: "miss", needed: 0.5 },
  { id: "degree", status: "miss", needed: 3 },
  { id: "language", status: "miss", language: "german" },
  { id: "license", status: "miss" },
  { id: "adLanguage", status: "miss", adLanguage: "german", cvLanguage: "english" },
];

// Together with the missing ones these cover every requirement and status
const REQUIREMENTS: Requirement[] = [
  ...MISSING,
  { id: "years", status: "ok", needed: 1, found: 6.6 },
  { id: "years", status: "unknown", needed: 3, found: null },
  { id: "degree", status: "ok", needed: 1 },
  { id: "language", status: "ok", language: "german" },
  { id: "license", status: "ok" },
  { id: "adLanguage", status: "warn", adLanguage: "german", cvLanguage: "english" },
  { id: "adPartLanguage", status: "unknown", adLanguage: "german" },
];

describe.each(LOCALES)("report messages: %s", (locale) => {
  const messages = REPORT_MESSAGES[locale];

  it("describes every check without gaps", () => {
    expect(new Set(CHECKS.map(({ id }) => id)).size).toBe(Object.keys(messages.checks).length);
    for (const check of CHECKS) {
      const { title, detail } = describeCheck(messages, check);
      expect(title).not.toBe("");
      expect(`${title} ${detail}`).not.toMatch(/undefined|null|NaN|\[object|: \./);
    }
  });

  it("describes every missing requirement without gaps", () => {
    for (const requirement of MISSING) {
      const { title, detail } = describeFix(messages, { type: "requirement", requirement });
      expect(`${title} ${detail}`).not.toMatch(/undefined|null|NaN|\[object/);
    }
  });

  it("describes every requirement differently for each status", () => {
    expect(new Set(REQUIREMENTS.map(({ id }) => id)).size).toBe(Object.keys(messages.jobMatch.requirements).length);
    const texts = REQUIREMENTS.map((requirement) => {
      const { title, detail } = describeRequirement(messages.jobMatch, requirement);
      return `${title} ${detail}`;
    });
    expect(new Set(texts).size).toBe(REQUIREMENTS.length);
    expect(texts.join("\n")).not.toMatch(/undefined|null|NaN|\[object/);
  });
});

it("counts bullets in the singular and leaves out a zero", () => {
  const { summary } = REPORT_MESSAGES.en.bullets;
  expect(summary(1, 1)).toBe("1 bullet reviewed, 1 could be stronger.");
  expect(summary(4, 0)).toBe("4 bullets reviewed.");
});

it("does not mention a file when the text was pasted", () => {
  const titleOf = (document: CvDocument) => describeCheck(REPORT_MESSAGES.en, analyzeCv(document).checks[0]).title;
  expect(titleOf({ text: "Too short", file: null })).toBe("Text is too short");
  expect(titleOf({ text: "Too short", file })).toBe("Text can't be read");
});

it("uses the singular for one in English", () => {
  const years: MissingRequirement = { id: "years", status: "miss", needed: 2, found: 1 };
  expect(describeFix(REPORT_MESSAGES.en, { type: "requirement", requirement: years }).detail).toContain("about 1 year.");
});

it("writes numbers the way each language does", () => {
  const years: MissingRequirement = { id: "years", status: "miss", needed: 5, found: 2.5 };
  expect(describeFix(REPORT_MESSAGES.en, { type: "requirement", requirement: years }).detail).toContain("2.5 years");
  expect(describeFix(REPORT_MESSAGES.tr, { type: "requirement", requirement: years }).detail).toContain("2,5 yıl");
});

it("writes percentages the way each language does", () => {
  expect(formatPercent(64, "en")).toBe("64%");
  expect(formatPercent(64, "tr")).toBe("%64");
});

it("writes the scan date the way each language does", () => {
  const date = new Date(2026, 11, 23);
  expect(REPORT_MESSAGES.en.scannedOn(date)).toBe("Scanned on December 23, 2026");
  expect(REPORT_MESSAGES.tr.scannedOn(date)).toBe("23 Aralık 2026 tarihinde tarandı");
});

it("names the saved report after the CV and the date", () => {
  const date = new Date(2026, 11, 23);
  expect(REPORT_MESSAGES.en.save.fileName(date, "Ada.Lovelace_CV.pdf")).toBe("Ada.Lovelace_CV - ATS report December 23, 2026");
  expect(REPORT_MESSAGES.tr.save.fileName(date)).toBe("ATS raporu 23 Aralık 2026");
});

it("shortens a long list of missing skills", () => {
  const keywords = { found: ["Go"], missing: ["A", "B", "C", "D", "E", "F", "G"], other: [], percent: 13 };
  const { detail } = describeFix(REPORT_MESSAGES.en, { type: "keywords", keywords });
  expect(detail).toBe("7 of 8 skills in the ad aren't in your CV: A, B, C, D, E +2. Add the ones you have.");
});

it("shows small files in KB and large ones in MB", () => {
  expect(formatFileSize(0.0001, "en")).toBe("1 KB");
  expect(formatFileSize(0.5, "en")).toBe("512 KB");
  expect(formatFileSize(0.9999, "en")).toBe("1 MB");
  expect(formatFileSize(2.04, "tr")).toBe("2,04 MB");
});
