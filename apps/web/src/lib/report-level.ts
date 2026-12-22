import type { AnalysisResult } from "./analyzer";
import { toneOfScore, type ScoreTone } from "./tone";

const MIN_KEYWORD_PERCENT = 50;

type Verdict = {
  level: ScoreTone;
  /** Whether the verdict is about the CV itself or about how well it fits the job. */
  subject: "cv" | "job";
};

/**
 * The overall verdict. The score alone can look too good for a job: keywords are only part of it and
 * requirements do not count at all. So a CV that misses either is never rated as a great fit.
 */
export function verdictOf({
  score,
  keywords,
  requirements,
}: Pick<AnalysisResult, "score" | "keywords" | "requirements">): Verdict {
  const level = toneOfScore(score);
  const keywordPercent = keywords?.percent ?? null;
  const hasFewKeywords = keywordPercent !== null && keywordPercent < MIN_KEYWORD_PERCENT;
  const missesRequirement = requirements?.some(({ status }) => status === "miss") ?? false;

  const hasNothingToCompare = keywordPercent === null && !missesRequirement;
  // The keywords match, so a low score comes from the CV, for example from a scanned file
  const isCvProblem = level === "bad" && !hasFewKeywords;
  if (hasNothingToCompare || isCvProblem) return { level, subject: "cv" };

  return { level: level === "ok" && (hasFewKeywords || missesRequirement) ? "warn" : level, subject: "job" };
}
