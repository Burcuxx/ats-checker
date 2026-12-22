import { ACTION_PHRASES, ACTION_PHRASES_FOLDED } from "./data/verbs";
import type { CvSections } from "./sections";
import { countMatches, fold } from "./text";
import type { Bullet, Check, CheckCategory, CheckId, CheckStatus, CvDocument, SectionId } from "./types";

/** Below this, the file is most likely a scanned image. */
export const MIN_READABLE_WORDS = 50;

const REQUIRED_SECTIONS: SectionId[] = ["summary", "experience", "education", "skills"];

const UNUSUAL_CHARACTERS = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{E000}-\u{F8FF}\u{FFFD}]/gu;
const GENERIC_FILE_NAME = /^(cv|resume|özgeçmiş|ozgecmis|document|untitled|adsız|belge|scan|tarama)[\s_\-\d()]*\.\w+$/i;
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const PHONE = /(\+?\d[\d\s().-]{8,}\d)/;
const LINKEDIN = /linkedin\.com\/in\//i;
const DATES = /\b((0?[1-9]|1[0-2])[./](19|20)\d{2}|(19|20)\d{2})\b/g;
/** Percentages, money and counts of people. The Turkish nouns may carry a suffix ("200 kullanıcıya"). */
const METRICS =
  /\d+\s?%|%\s?\d+|[₺$€£]\s?\d[\d.,]*(\s?(k|m|bin|milyon|million)(?![\p{L}\p{N}]))?|\d+[.,]?\d*\s?((kişi(?!sel)|kullanıcı|müşteri)\p{L}*|(k|m|bin|milyon|million|tl|₺|\$|€|£|users|customers)(?![\p{L}\p{N}]))/giu;

function check<Id extends CheckId>(
  category: CheckCategory,
  id: Id,
  status: CheckStatus,
  weight: number,
  params: Check<Id>["params"],
  ratio?: number,
): Check {
  return { category, id, status, weight, params, ratio } as Check;
}

const STATUS_RATIO: Record<CheckStatus, number> = { pass: 1, warn: 0.5, fail: 0 };

/** The share of its weight a check earns (0-1). */
export const earnedRatio = ({ ratio, status }: Check) => ratio ?? STATUS_RATIO[status];

const passOr = (isGood: boolean, otherwise: CheckStatus): CheckStatus => (isGood ? "pass" : otherwise);

function gapStatus(ratio: number): CheckStatus {
  if (ratio > 0.35) return "fail";
  return ratio > 0.15 ? "warn" : "pass";
}

export function formatChecks(cv: CvDocument, wordCount: number): Check[] {
  const checks = [
    check("format", "readable", passOr(wordCount >= MIN_READABLE_WORDS, "fail"), 25, { wordCount, isPasted: !cv.file }),
  ];

  if (cv.layout) {
    const { twoColumns, wideGapRatio } = cv.layout;
    const status = twoColumns ? "fail" : gapStatus(wideGapRatio);
    checks.push(check("format", "columns", status, 10, { twoColumns, wideGapPercent: Math.round(wideGapRatio * 100) }));
  }
  if (cv.tableCount !== undefined) {
    checks.push(check("format", "tables", passOr(!cv.tableCount, "fail"), 10, { count: cv.tableCount }));
  }
  if (cv.imageCount !== undefined) {
    checks.push(check("format", "images", passOr(!cv.imageCount, "warn"), 5, { count: cv.imageCount }));
  }

  const unusual = countMatches(cv.text, UNUSUAL_CHARACTERS);
  checks.push(check("format", "chars", passOr(unusual <= 3, "warn"), 4, { count: unusual }));

  if (cv.file) {
    const { name, size, extension } = cv.file;
    const megabytes = size / 1024 / 1024;
    checks.push(
      check("format", "format", passOr(["pdf", "docx"].includes(extension), "warn"), 5, { extension }),
      check("format", "filename", passOr(!GENERIC_FILE_NAME.test(name), "warn"), 3, { name }),
      check("format", "filesize", passOr(megabytes <= 2, "warn"), 3, { megabytes }),
    );
  }
  return checks;
}

export function structureChecks(cv: CvDocument, sections: CvSections, wordCount: number): Check[] {
  const isReadable = wordCount >= MIN_READABLE_WORDS;
  const checks: Check[] = [];

  const hasLinkedin = LINKEDIN.test(cv.text);
  const missingContact: ("email" | "phone")[] = [];
  if (!EMAIL.test(cv.text)) missingContact.push("email");
  if (!PHONE.test(cv.text)) missingContact.push("phone");
  const contactStatus = passOr(!missingContact.length, missingContact.length === 2 ? "fail" : "warn");
  checks.push(check("structure", "contact", contactStatus, 12, { hasLinkedin, missing: missingContact }));
  if (!hasLinkedin && isReadable) checks.push(check("structure", "linkedin", "warn", 2, {}));

  const found = REQUIRED_SECTIONS.filter((id) => sections.byHeading[id]);
  const missing = REQUIRED_SECTIONS.filter((id) => !sections.byHeading[id]);
  const sectionStatus = passOr(!missing.length, missing.length >= 2 ? "fail" : "warn");
  checks.push(check("structure", "sections", sectionStatus, 15, { found, missing }));

  if (isReadable) {
    const tooShort = wordCount < 250;
    checks.push(check("structure", "length", passOr(!tooShort && wordCount <= 1200, "warn"), 6, { wordCount, tooShort }));
  }
  if (cv.pageCount && cv.pageCount > 2) checks.push(check("structure", "pages", "warn", 3, { count: cv.pageCount }));

  const dates = countMatches(cv.text, DATES);
  checks.push(check("structure", "dates", passOr(dates >= 2, "warn"), 5, { count: dates }));
  return checks;
}

export function contentChecks(cvText: string, bullets: Bullet[]): Check[] {
  const total = bullets.length;

  // Too few bullets to judge, so look at the whole CV
  if (total < 3) {
    const foldedCv = fold(cvText);
    const metrics = countMatches(cvText, METRICS);
    const verbs = ACTION_PHRASES.filter((_, index) => foldedCv.includes(ACTION_PHRASES_FOLDED[index]));
    return [
      check("content", "metrics", passOr(metrics >= 3, "warn"), 12, { count: metrics }, Math.min(1, metrics / 5)),
      check("content", "verbs", passOr(verbs.length >= 4, "warn"), 8, { examples: verbs.slice(0, 6) }, Math.min(1, verbs.length / 5)),
    ];
  }

  // Proportional: numbers in half of the bullets earn half of the points
  const withoutNumber = bullets.filter(({ issues }) => issues.includes("noNumber")).length;
  const withoutAction = bullets.filter(({ issues }) => issues.includes("weak") || issues.includes("noVerb")).length;
  const numberRatio = (total - withoutNumber) / total;
  const actionRatio = (total - withoutAction) / total;
  return [
    check("content", "bulletNumbers", passOr(numberRatio >= 0.7, "warn"), 15, { total, withoutNumber }, numberRatio),
    check("content", "bulletVerbs", passOr(actionRatio >= 0.85, "warn"), 10, { total, withoutAction }, actionRatio),
  ];
}

/** Reminds the user to add a job ad. Its weight is 0, so it does not affect the score. */
export const missingJobAdCheck = () => check("info", "jobAd", "warn", 0, {});
