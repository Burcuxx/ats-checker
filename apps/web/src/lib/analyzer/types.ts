import type { LanguageKey } from "./data/languages";

/** A CV read from a file or from pasted text. */
export type CvDocument = {
  text: string;
  /** Null for pasted text. */
  file: { name: string; size: number; extension: string } | null;
  /** Known for PDF only. */
  pageCount?: number;
  layout?: { twoColumns: boolean; wideGapRatio: number };
  /** Known for PDF and DOCX. */
  imageCount?: number;
  /** Known for DOCX only. */
  tableCount?: number;
};

export type SectionId = "summary" | "experience" | "education" | "skills";

/** The data the UI needs to describe each check. */
type CheckParams = {
  readable: { wordCount: number; isPasted: boolean };
  columns: { twoColumns: boolean; wideGapPercent: number };
  tables: { count: number };
  images: { count: number };
  chars: { count: number };
  format: { extension: string };
  filename: { name: string };
  filesize: { megabytes: number };
  contact: { hasLinkedin: boolean; missing: ("email" | "phone")[] };
  linkedin: Record<string, never>;
  sections: { found: SectionId[]; missing: SectionId[] };
  length: { wordCount: number; tooShort: boolean };
  pages: { count: number };
  dates: { count: number };
  bulletNumbers: { total: number; withoutNumber: number };
  bulletVerbs: { total: number; withoutAction: number };
  metrics: { count: number };
  verbs: { examples: string[] };
  jobAd: Record<string, never>;
};

export type CheckId = keyof CheckParams;
export type CheckStatus = "pass" | "warn" | "fail";
export type CheckCategory = "format" | "structure" | "content" | "info";

export type Check<Id extends CheckId = CheckId> = {
  [K in Id]: {
    id: K;
    category: CheckCategory;
    status: CheckStatus;
    weight: number;
    params: CheckParams[K];
    /** When set, the score uses this ratio (0-1) instead of the status. */
    ratio?: number;
  };
}[Id];

export type BulletIssue = "noNumber" | "weak" | "noVerb" | "long" | "short";
export type Bullet = { text: string; issues: BulletIssue[] };

/** Doctorate, master's, bachelor's and associate degree. */
export type DegreeLevel = 3 | 2 | 1 | 0.5;

export type Requirement =
  | { id: "years"; status: "ok" | "miss"; needed: number; found: number }
  | { id: "years"; status: "unknown"; needed: number; found: null }
  | { id: "degree"; status: "ok" | "miss"; needed: DegreeLevel }
  | { id: "language"; status: "ok" | "miss"; language: LanguageKey }
  | { id: "license"; status: "ok" | "miss" }
  /** The job ad is written in a different language than the CV. */
  | { id: "adLanguage"; status: "warn" | "miss"; adLanguage: LanguageKey; cvLanguage: LanguageKey }
  /** Part of the job ad is in a language the CV does not mention. */
  | { id: "adPartLanguage"; status: "unknown"; adLanguage: LanguageKey };

export type RequirementStatus = Requirement["status"];
export type MissingRequirement = Requirement & { status: "miss" };

export type KeywordMatch = {
  found: string[];
  missing: string[];
  /** Product names and abbreviations that do not affect the score. */
  other: { name: string; inCv: boolean }[];
  /** Null when the ad contains nothing to compare. */
  percent: number | null;
};

/** A piece of a line, marked when it is something the analysis found. */
export type TextPart = { text: string; mark: "keyword" | "contact" | null };

/** A line of the text that was read from the CV. Empty lines are left out. */
export type TextLine = {
  kind: "heading" | "weakBullet" | "text";
  /** True when there is an empty line before this one. */
  afterGap: boolean;
  parts: TextPart[];
};

export type AnalysisResult = {
  document: CvDocument;
  /** The rules are made for English, so a CV in another language gets a misleading score. */
  isEnglish: boolean;
  wordCount: number;
  score: number;
  subscores: { format: number; structure: number; content: number; keywords?: number };
  checks: Check[];
  bullets: Bullet[];
  /** Null when no job ad was given. */
  keywords: KeywordMatch | null;
  requirements: Requirement[] | null;
  /** The CV as an ATS reads it. */
  textLines: TextLine[];
};
