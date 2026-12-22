import { extractBullets, judgeBullet } from "./bullets";
import { contentChecks, earnedRatio, formatChecks, MIN_READABLE_WORDS, missingJobAdCheck, structureChecks } from "./checks";
import { matchKeywords } from "./keywords";
import { checkRequirements } from "./requirements";
import { splitSections } from "./sections";
import { detectTextLanguage, splitWords } from "./text";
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

/**
 * Scores a CV and, when a job ad is given, compares keywords and requirements.
 * `now` is used to measure ongoing jobs.
 */
export function analyzeCv(document: CvDocument, jobAd = "", now = new Date()): AnalysisResult {
  const { text } = document;
  const hasJobAd = jobAd.trim() !== "";
  const wordCount = splitWords(text).length;
  const sections = splitSections(text);
  const language = detectTextLanguage(text);
  const bullets = extractBullets(sections).map((bullet) => ({ text: bullet, issues: judgeBullet(bullet, language) }));

  const format = formatChecks(document, wordCount);
  const structure = structureChecks(document, sections, wordCount);
  const content = contentChecks(text, bullets);
  const checks = [...format, ...structure, ...content, ...(hasJobAd ? [] : [missingJobAdCheck()])];

  const rawScore = weightedScore(checks);
  const cvScore = wordCount < MIN_READABLE_WORDS ? Math.min(rawScore, UNREADABLE_MAX_SCORE) : rawScore;
  const keywords = hasJobAd ? matchKeywords(jobAd, text) : null;
  const keywordScore = keywords?.percent ?? null;

  return {
    document,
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
    keywords,
    requirements: hasJobAd ? checkRequirements({ jobAd, cvText: text, sections, now }) : null,
  };
}
