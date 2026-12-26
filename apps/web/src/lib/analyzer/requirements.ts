import { LANGUAGE_KEYS, LANGUAGE_NAMES, type LanguageKey } from "./data/languages";
import { highestDegree, lowestDegree } from "./degrees";
import { experienceYears } from "./experience";
import { detectLanguages, looksEnglish, mentionsPolishLanguage } from "./languages";
import type { CvSections } from "./sections";
import { fold, hasTerm } from "./text";
import type { Requirement } from "./types";

/** In a range ("3-5 years"), the lower number is what the ad requires. */
const YEARS = /(?<!\d)(\d{1,2})\s*\+?\s*(?:(?:[-–—]|to)\s*\d+\s*\+?\s*)?(?:years?|yrs)/g;
const DRIVING_LICENSE = /driving licen|driver'?s licen/;
/** Allows for rounding in dates (years). */
const YEARS_TOLERANCE = 0.25;

type Input = { jobAd: string; cvText: string; sections: CvSections; now: Date };

const mentions = (foldedText: string, language: LanguageKey) =>
  LANGUAGE_NAMES[language].some((name) => hasTerm(foldedText, name));

function yearsRequirement(foldedAd: string, sections: CvSections, now: Date): Requirement[] {
  const years = [...foldedAd.matchAll(YEARS)].map((match) => Number(match[1])).filter((n) => n > 0 && n <= 20);
  if (!years.length) return [];

  const needed = Math.max(...years);
  const { experience, education = [] } = sections.byHeading;
  // Without an experience section, look at everything except education dates
  const lines = experience?.length ? experience : sections.all.filter((line) => !education.includes(line));
  const found = experienceYears(lines.map(({ text }) => text), now);
  if (found === null) return [{ id: "years", status: "unknown", needed, found }];
  return [{ id: "years", status: found + YEARS_TOLERANCE >= needed ? "ok" : "miss", needed, found }];
}

function degreeRequirement(foldedAd: string, foldedCv: string): Requirement[] {
  const needed = lowestDegree(foldedAd);
  if (!needed) return [];
  return [{ id: "degree", status: highestDegree(foldedCv) >= needed ? "ok" : "miss", needed }];
}

function languageRequirements(jobAd: string, foldedAd: string, cvText: string, foldedCv: string): Requirement[] {
  // An English ad does not have to ask for English. withAdLanguage handles ads in other languages
  const adIsEnglish = (detectLanguages(jobAd).main ?? "english") === "english";
  const cvIsEnglish = looksEnglish(cvText);

  return LANGUAGE_KEYS.filter((language) => {
    const isAsked = mentions(foldedAd, language) || (language === "polish" && mentionsPolishLanguage(jobAd));
    return isAsked && !(language === "english" && adIsEnglish);
  }).map((language) => {
    const isKnown =
      mentions(foldedCv, language) ||
      (language === "polish" && mentionsPolishLanguage(cvText)) ||
      (language === "english" && cvIsEnglish);
    return { id: "language", status: isKnown ? "ok" : "miss", language };
  });
}

function licenseRequirement(foldedAd: string, foldedCv: string): Requirement[] {
  if (!DRIVING_LICENSE.test(foldedAd)) return [];
  return [{ id: "license", status: DRIVING_LICENSE.test(foldedCv) ? "ok" : "miss" }];
}

/**
 * An ad written in another language usually means the company expects you to speak it.
 * Adds this to the list without affecting the score.
 */
function withAdLanguage(requirements: Requirement[], jobAd: string, cvText: string, foldedCv: string): Requirement[] {
  const ad = detectLanguages(jobAd);
  const cvLanguage = detectLanguages(cvText).main;
  if (!ad.main || !cvLanguage) return requirements;

  const isListed = (language: LanguageKey) =>
    requirements.some((item) => item.id === "language" && item.language === language);
  const withPart = (language: LanguageKey): Requirement[] =>
    mentions(foldedCv, language) || isListed(language)
      ? requirements
      : [...requirements, { id: "adPartLanguage", status: "unknown", adLanguage: language }];

  if (ad.main !== cvLanguage) {
    // In a mixed-language ad that includes the CV's language, this is only a hint
    if (ad.second === cvLanguage) return withPart(ad.main);

    const rest = requirements.filter((item) => !(item.id === "language" && item.language === ad.main));
    const status = mentions(foldedCv, ad.main) ? "warn" : "miss";
    return [{ id: "adLanguage", status, adLanguage: ad.main, cvLanguage }, ...rest];
  }
  if (ad.second) return withPart(ad.second);
  return requirements;
}

export function checkRequirements({ jobAd, cvText, sections, now }: Input): Requirement[] {
  const foldedAd = fold(jobAd);
  const foldedCv = fold(cvText);
  const requirements = [
    ...yearsRequirement(foldedAd, sections, now),
    ...degreeRequirement(foldedAd, foldedCv),
    ...languageRequirements(jobAd, foldedAd, cvText, foldedCv),
    ...licenseRequirement(foldedAd, foldedCv),
  ];
  return withAdLanguage(requirements, jobAd, cvText, foldedCv);
}
