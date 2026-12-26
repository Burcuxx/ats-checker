import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
// @ts-expect-error The package has no types for its worker
import * as pdfWorker from "pdfjs-dist/legacy/build/pdf.worker.min.mjs";
import { describe, expect, it, vi } from "vitest";
import { readCvFile } from "@/lib/read-cv";
import { analyzeCv } from "../analyze";
import { JOB_ADS, type JobAdId } from "./fixtures/job-ads";
import legacyResults from "./fixtures/legacy-results.json";
import { toLegacyShape } from "./legacy-shape";

// legacy-results.json was recorded from the original index.html engine on this date.
const RECORDED_AT = new Date("2026-12-22T12:00:00Z");
const SAMPLES_DIR = fileURLToPath(new URL("../../../../../../samples/", import.meta.url));

// There is no bundler here to serve the PDF worker, so PDF.js gets it directly instead of downloading it.
vi.stubGlobal("fetch", async () => new Response());
vi.stubGlobal("pdfjsWorker", pdfWorker);

// Intended difference: the original engine took words like "und" and "van" for skills, which also lowered the score
const ADS_IN_OTHER_LANGUAGES = ["german", "englishWithDutch"];
const withoutKeywords = (result: object) => ({
  ...result,
  score: undefined,
  kw: undefined,
  subs: { ...(result as { subs: object }).subs, keywords: undefined },
});

const readSample = async (fileName: string) =>
  readCvFile(new File([await readFile(SAMPLES_DIR + fileName)], fileName));

describe.each(Object.entries(legacyResults))("%s", (fileName, { doc, results }) => {
  it("reads the same text as the original engine", async () => {
    const actual = toLegacyShape(analyzeCv(await readSample(fileName))).doc;
    expect(JSON.parse(JSON.stringify(actual))).toEqual(doc);
  });

  it("knows whether the CV is in English", async () => {
    expect(analyzeCv(await readSample(fileName)).isEnglish).toBe(!fileName.startsWith("ornek_cv"));
  });

  // The ornek_cv files are in Turkish. They only test reading, because the analysis is for English CVs.
  if (!Object.keys(results).length) return;

  it.each(Object.entries(results))("matches the original engine for the %s job ad", async (jobAdId, expected) => {
    const cv = await readSample(fileName);
    const actual = toLegacyShape(analyzeCv(cv, JOB_ADS[jobAdId as JobAdId], RECORDED_AT));

    const comparable = ADS_IN_OTHER_LANGUAGES.includes(jobAdId) ? withoutKeywords : (result: object) => result;
    expect(comparable(JSON.parse(JSON.stringify(actual)))).toEqual(comparable({ doc, ...expected }));
  });
});
