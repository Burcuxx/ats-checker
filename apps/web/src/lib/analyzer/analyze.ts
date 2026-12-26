import { extractBullets, judgeBullet } from "./bullets";
import { contentChecks, earnedRatio, formatChecks, MIN_READABLE_WORDS, missingJobAdCheck, structureChecks } from "./checks";
import { matchKeywords } from "./keywords";
import { detectLanguages, looksEnglish } from "./languages";
import { checkRequirements } from "./requirements";
import { splitSections, type CvSections } from "./sections";
import { annotateLines } from "./text-lines";
import { splitWords } from "./text";
import type { AnalysisResult, Check, CvDocument } from "./types";

const UNREADABLE_MAX_SCORE = 20;
const KEYWORD_SHARE = 0.3;

/** Weighted average of the checks (0-100). */
function weightedScore(checks: Check[]): number {
  let total = 0;
  let earned = 0;
  for (const check of checks) {
    total += check.weight;
    earned += check.weight * earnedRatio(check);
  }
  return total ? Math.round((earned / total) * 100) : 100;
}

/** A CV can be too short on full sentences to detect its language; then its headings tell. */
function isEnglishCv(text: string, { byHeading }: CvSections, wordCount: number): boolean {
  if (looksEnglish(text)) return true;
  const isUnclear = detectLanguages(text).main === null;
  return isUnclear && (wordCount < MIN_READABLE_WORDS || Object.keys(byHeading).length > 0);
}

/**
 * Scores a CV and, when a job ad is given, compares keywords and requirements.
 * `now` is used to measure ongoing jobs.
 */
export function analyzeCv(document: CvDocument, jobAd = "", now = new Date()): AnalysisResult {
  const { text } = document;
  const hasJobAd = jobAd.trim() !== "";
  const wordCount = splitWords(text).length;
  const sections = splitSections(text);
  const foundBullets = extractBullets(sections).map((bullet) => ({
    ...bullet,
    issues: judgeBullet(bullet.text),
  }));
  const bullets = foundBullets.map(({ text, issues }) => ({ text, issues }));

  const format = formatChecks(document, wordCount);
  const structure = structureChecks(document, sections, wordCount);
  const content = contentChecks(text, bullets);
  const checks = [...format, ...structure, ...content, ...(hasJobAd ? [] : [missingJobAdCheck()])];

  const rawScore = weightedScore(checks);
  const cvScore = wordCount < MIN_READABLE_WORDS ? Math.min(rawScore, UNREADABLE_MAX_SCORE) : rawScore;
  const { cvForms, ...keywords } = matchKeywords(jobAd, text);
  const keywordScore = hasJobAd ? keywords.percent : null;

  return {
    document,
    isEnglish: isEnglishCv(text, sections, wordCount),
    wordCount,
    score:
      keywordScore === null ? cvScore : Math.round(cvScore * (1 - KEYWORD_SHARE) + keywordScore * KEYWORD_SHARE),
    subscores: {
      format: weightedScore(format),
      structure: weightedScore(structure),
      content: weightedScore(content),
      ...(keywordScore !== null && { keywords: keywordScore }),
    },
    checks,
    bullets,
    keywords: hasJobAd ? keywords : null,
    requirements: hasJobAd ? checkRequirements({ jobAd, cvText: text, sections, now }) : null,
    textLines: annotateLines(text, {
      weakLines: foundBullets.filter(({ issues }) => issues.length > 0).flatMap(({ lineIndexes }) => lineIndexes),
      keywordForms: cvForms,
    }),
  };
}
