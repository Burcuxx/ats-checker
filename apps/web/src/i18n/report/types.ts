import type {
  AnalysisResult,
  Check,
  CheckId,
  KeywordMatch,
  MissingRequirement,
  Requirement,
  RequirementStatus,
} from "@/lib/analyzer";

export type MessageText = { title: string; detail: string };

type ByScore = { ok: string; warn: string; bad: string };

/** Texts of the scan result. Some depend on the result, so they are functions. */
export type ReportMessages = {
  title: string;
  subtitle: string;
  /** Used instead when a job ad was given. */
  titleWithJobAd: string;
  subtitleWithJobAd: string;

  scoreLabel: string;
  levels: ByScore;
  levelsWithJobAd: ByScore;
  verdicts: ByScore;
  verdictsWithJobAd: ByScore;
  words: (count: number) => string;
  pages: (count: number) => string;
  pastedText: string;
  subscores: Record<keyof AnalysisResult["subscores"], string>;

  /** The counts are read out by screen readers after the tab name. */
  tabs: {
    label: string;
    plan: string;
    planCount: (count: number) => string;
    jobMatch: string;
    jobMatchCount: (count: number) => string;
  };

  actionPlan: {
    title: string;
    subtitle: string;
    nothingToFix: string;
    priorities: { critical: string; worthFixing: string; suggested: string };
    passedChecks: (count: number) => string;
    /** Leads from the plan to the full list of skills. */
    showAllSkills: string;
  };
  checks: { [Id in CheckId]: (check: Check<Id>) => MessageText };
  /** Skills in the job ad that were not found in the CV. */
  missingKeywords: (keywords: KeywordMatch) => MessageText;
  /** Requirements of the job ad that were not found in the CV. */
  missingRequirements: { [Id in MissingRequirement["id"]]: (requirement: Extract<MissingRequirement, { id: Id }>) => MessageText };

  jobMatch: {
    noJobAd: string;
    percent: (value: number) => string;
    keywordsTitle: string;
    keywordsHint: string;
    /** The ad contains no known skills. */
    noKeywords: string;
    missing: string;
    noMissing: string;
    found: string;
    noFound: string;
    /** Names in the ad that are not known skills. */
    otherTitle: string;
    otherHint: string;
    /** Read out after a name that the CV also contains. */
    inYourCv: string;
    /** The ad and the CV are in different languages. */
    otherLanguage: string;
    requirementsTitle: string;
    noRequirements: string;
    statuses: Record<RequirementStatus, string>;
    requirements: { [Id in Requirement["id"]]: (requirement: Extract<Requirement, { id: Id }>) => MessageText };
  };
};
