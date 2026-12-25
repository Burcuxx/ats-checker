import { earnedRatio } from "./checks";
import type { AnalysisResult, Check, KeywordMatch, MissingRequirement, Requirement } from "./types";

export type Fix =
  | { type: "check"; check: Check }
  | { type: "requirement"; requirement: MissingRequirement }
  | { type: "keywords"; keywords: KeywordMatch };

const isMissing = (requirement: Requirement): requirement is MissingRequirement => requirement.status === "miss";

const lostPoints = (check: Check) => check.weight * (1 - earnedRatio(check));

/**
 * What to improve, most useful first: critical checks, what the job ad asks for and the CV lacks, then the rest.
 * Within a group, the check that costs the most points comes first.
 */
export function buildActionPlan({
  checks,
  keywords,
  requirements,
}: Pick<AnalysisResult, "checks" | "keywords" | "requirements">): Fix[] {
  const byLostPoints = checks.toSorted((a, b) => lostPoints(b) - lostPoints(a));
  const pick = (matches: (check: Check) => boolean) =>
    byLostPoints.filter(matches).map((check): Fix => ({ type: "check", check }));

  const missingKeywords: Fix[] = keywords?.missing.length ? [{ type: "keywords", keywords }] : [];

  return [
    ...pick(({ status }) => status === "fail"),
    ...(requirements ?? [])
      .filter(isMissing)
      .map((requirement): Fix => ({ type: "requirement", requirement })),
    ...missingKeywords,
    // Costs no points, but without a job ad half of the report is missing
    ...pick(({ id }) => id === "jobAd"),
    ...pick(({ id, status }) => status === "warn" && id !== "jobAd"),
  ];
}
