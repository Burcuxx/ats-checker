import { expect, it } from "vitest";
import { checkRequirements } from "./requirements";
import { splitSections } from "./sections";

const check = (jobAd: string, cvText: string) =>
  checkRequirements({ jobAd, cvText, sections: splitSections(cvText), now: new Date("2026-06-15") });

it.each([
  ["3-5 years of experience", 3],
  ["3–5 years of experience", 3],
  ["3 to 5 years of experience", 3],
  ["at least 4 years", 4],
  ["10+ years", 10],
  ["Growing since 2015 – 10 years of experience needed", 10],
])("reads the years in %j", (jobAd, needed) => {
  expect(check(jobAd, "")).toContainEqual({ id: "years", status: "unknown", needed, found: null });
});

it("accepts a driver’s license with a curly apostrophe", () => {
  expect(check("Driver’s license needed", "Driver's license")).toEqual([{ id: "license", status: "ok" }]);
});

it("does not take 'polished' in the CV for the Polish language", () => {
  const jobAd = "You speak Polish";
  expect(check(jobAd, "I polished the design")).toEqual([{ id: "language", status: "miss", language: "polish" }]);
  expect(check(jobAd, "English, Polish")).toEqual([{ id: "language", status: "ok", language: "polish" }]);
});

it("does not assume an unreadable CV knows English", () => {
  expect(check("İyi derecede İngilizce bilen", "")).toEqual([{ id: "language", status: "miss", language: "english" }]);
});

it.each([
  ["Managed a team of 5 and built the website", "ok"],
  ["Ich habe ein Team geleitet", "miss"],
])("infers English only from English text: %j", (cvText, status) => {
  expect(check("İyi derecede İngilizce bilen", cvText)).toEqual([{ id: "language", status, language: "english" }]);
});
