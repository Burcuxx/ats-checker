import type {
  AnalysisResult,
  BulletIssue,
  Check,
  CheckId,
  KeywordMatch,
  MissingRequirement,
  Requirement,
  RequirementStatus,
} from "@/lib/analyzer";

export type MessageText = { title: string; detail: string };

/** Tab names; the short one is used on phones, where the long ones do not fit side by side. */
type TabLabel = { long: string; short: string };

type ByScore = { ok: string; warn: string; bad: string };

/** Texts of the scan result. Some depend on the result, so they are functions. */
export type ReportMessages = {
  title: string;
  subtitle: string;
  /** Used instead when a job ad was given. */
  titleWithJobAd: string;
  subtitleWithJobAd: string;

  /** Printed under the title, so that saved reports can be told apart. */
  scannedOn: (date: Date) => string;

  /** Shown above the score of a CV that is not in English. */
  notEnglish: string;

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
    plan: TabLabel;
    planCount: (count: number) => string;
    jobMatch: TabLabel;
    jobMatchCount: (count: number) => string;
    bullets: TabLabel;
    bulletsCount: (count: number) => string;
    atsView: TabLabel;
  };

  actionPlan: {
    title: string;
    subtitle: string;
    nothingToFix: string;
    priorities: { critical: string; worthFixing: string; suggested: string };
    passedChecks: (count: number) => string;
    /** Leads from the plan to the full list of skills. */
    showAllSkills: string;
    /** Leads from the plan to the bullets it is about. */
    showBullets: string;
  };
  checks: { [Id in CheckId]: (check: Check<Id>) => MessageText };
  /** Skills in the job ad that were not found in the CV. */
  missingKeywords: (keywords: KeywordMatch) => MessageText;
  /** Requirements of the job ad that were not found in the CV. */
  missingRequirements: { [Id in MissingRequirement["id"]]: (requirement: Extract<MissingRequirement, { id: Id }>) => MessageText };

  jobMatch: {
    title: string;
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

  bullets: {
    title: string;
    summary: (total: number, weak: number) => string;
    /** The CV contains no bullets. */
    noBullets: string;
    allGood: string;
    tipsTitle: string;
    listTitle: string;
    /** `name` marks a bullet, `tip` says how to fix it. */
    issues: Record<BulletIssue, { name: string; tip: string }>;
  };

  atsView: {
    title: string;
    subtitle: string;
    /** Nothing could be read from the file. */
    noText: string;
    /** Name of the box with the text, for screen readers. */
    textLabel: string;
    legend: Record<"heading" | "weakBullet" | "keyword" | "contact", string>;
  };

  save: {
    title: string;
    hint: string;
    button: string;
    /** Suggested name of the PDF; there is no CV file when the text was pasted. */
    fileName: (date: Date, cvName?: string) => string;
  };
};
