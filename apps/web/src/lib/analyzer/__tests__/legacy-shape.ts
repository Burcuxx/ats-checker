import type { AnalysisResult, Check, CvDocument, Requirement } from "../types";

/** Maps results to the field names of the original index.html engine, so both can be compared. */
export function toLegacyShape({ document, ...result }: AnalysisResult) {
  return {
    doc: toLegacyDocument(document),
    wc: result.wordCount,
    score: result.score,
    subs: result.subscores,
    checks: result.checks.map((check) => ({
      cat: check.category,
      id: check.id === "jobAd" ? "jd" : check.id,
      status: check.status,
      weight: check.weight,
      ratio: check.ratio,
      p: toLegacyParams(check),
    })),
    bullets: result.bullets,
    kw: result.keywords && {
      // The original engine showed skill names in lowercase
      found: result.keywords.found.map((name) => name.toLowerCase()),
      missing: result.keywords.missing.map((name) => name.toLowerCase()),
      other: result.keywords.other,
      pct: result.keywords.percent,
    },
    reqs: result.requirements?.map(toLegacyRequirement) ?? null,
  };
}

function toLegacyDocument(document: CvDocument) {
  return {
    text: document.text,
    pages: document.pageCount ?? null,
    images: document.imageCount,
    tables: document.tableCount,
    columns: document.layout?.twoColumns,
    multiColRatio: document.layout?.wideGapRatio,
  };
}

function toLegacyParams(check: Check): Record<string, unknown> {
  switch (check.id) {
    case "readable":
      return { wc: check.params.wordCount };
    case "columns":
      return check.params.twoColumns ? { two: true } : { pct: check.params.wideGapPercent };
    case "tables":
    case "images":
    case "chars":
    case "pages":
    case "dates":
    case "metrics":
      return { n: check.params.count };
    case "format":
      return { ext: check.params.extension };
    case "filename":
      return { name: check.params.name };
    case "filesize":
      return { mb: check.params.megabytes.toFixed(check.params.megabytes < 1 ? 2 : 1) };
    case "contact":
      return { li: check.params.hasLinkedin, missing: check.params.missing };
    case "sections":
      return check.params;
    case "length":
      return { wc: check.params.wordCount, short: check.params.tooShort };
    case "bulletNumbers":
      return { total: check.params.total, without: check.params.withoutNumber };
    case "bulletVerbs":
      return { total: check.params.total, bad: check.params.withoutAction };
    case "verbs":
      return { list: check.params.examples.join(", ") };
    case "linkedin":
    case "jobAd":
      return {};
  }
}

function toLegacyRequirement(requirement: Requirement) {
  const { status } = requirement;
  switch (requirement.id) {
    case "years":
      return { id: "years", status, p: { need: requirement.needed, have: requirement.found } };
    case "degree":
      return { id: "degree", status, p: { need: requirement.needed } };
    case "language":
      return { id: "lang", status, p: { key: requirement.language } };
    case "license":
      return { id: "license", status, p: {} };
    case "adLanguage":
      return { id: "adLang", status, p: { ad: requirement.adLanguage, cv: requirement.cvLanguage } };
    case "adPartLanguage":
      return { id: "adPart", status, p: { ad: requirement.adLanguage } };
  }
}
