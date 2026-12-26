import { describe, expect, it } from "vitest";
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

const GERMAN_AD =
  "Wir suchen eine Person für das Team in Berlin. Du arbeitest mit den Kunden und bist für die Planung zuständig. Business English ist wichtig.";

it("does not assume an unreadable CV knows English", () => {
  expect(check(GERMAN_AD, "")).toEqual([{ id: "language", status: "miss", language: "english" }]);
});

it.each([
  ["Managed a team of 5 and built the website", "ok"],
  ["Ich habe ein Team geleitet", "miss"],
])("infers English only from English text: %j", (cvText, status) => {
  expect(check(GERMAN_AD, cvText)).toEqual([{ id: "language", status, language: "english" }]);
});

describe("an ad in another language that asks for this language", () => {
  const DUTCH = "Wij zoeken een ontwikkelaar voor ons team. Je werkt met de klanten en je bent verantwoordelijk voor het platform. Je spreekt vloeiend Nederlands en je hebt ervaring met React.";
  const missingDutch = { id: "language", status: "miss", language: "dutch" };

  it("reports it when the CV is too short to detect its language", () => {
    expect(check(DUTCH, "Ada Lane\nReact, CSS")).toContainEqual(missingDutch);
  });

  it("reports it when a part of the ad is in English", () => {
    const english = "We are a team of engineers and we work with the best tools for the web.";
    const cv = "I worked with the team and for the clients of the company, and I led the design of the product for a year.";
    expect(check(`${DUTCH} ${english}`, cv)).toContainEqual(missingDutch);
  });
});
