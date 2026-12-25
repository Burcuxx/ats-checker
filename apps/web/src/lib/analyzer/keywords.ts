import { LANGUAGE_NAMES, type LanguageKey } from "./data/languages";
import { SKILLS, type Skill } from "./data/skills";
import { STOP_WORDS } from "./data/stop-words";
import { detectLanguages } from "./languages";
import { stem } from "./stem";
import {
  countMatches,
  detectTextLanguage,
  escapeRegExp,
  fold,
  hasTerm,
  lowerTr,
  wordsStartingWith,
  type TextLanguage,
} from "./text";
import type { KeywordMatch } from "./types";

type Term = {
  name: string;
  spellings: string[];
  score: number;
  /** The forms of the term that the CV uses, folded; empty when it is missing. */
  formsInCv: (foldedCv: string) => string[];
};

const MIN_KNOWN_SKILLS = 3;
const MAX_FREQUENT_TERMS = 15;
const MAX_OTHER_TERMS = 15;
const MAX_KEYWORDS = 30;
/** Ranks known skills above ordinary frequent words. */
const KNOWN_SKILL_SCORE = 10;

/** Shorter words are too likely to be the start of an unrelated word. */
const MIN_PREFIX_LENGTH = 7;

/** The languages that STOP_WORDS and stem support. */
const FREQUENT_WORD_LANGUAGES: (LanguageKey | null)[] = ["turkish", "english", null];

const LANGUAGE_WORDS = new Set(Object.values(LANGUAGE_NAMES).flat());

/** Accepts plurals ("design tokens", "a design token") and Turkish suffixes on long names ("salesforceu"). */
function skillForms(foldedCv: string, { spellings, cvForms }: Required<Skill>): string[] {
  return [...spellings, ...cvForms].flatMap((spelling) => {
    const forms = [spelling];
    // "excel" is not "excels"
    if (spelling.length >= MIN_PREFIX_LENGTH) {
      if (spelling.endsWith("s")) forms.push(spelling.slice(0, -1));
      if (spelling.includes(" ")) forms.push(`${spelling}s`);
      else forms.push(...wordsStartingWith(foldedCv, spelling));
    }
    return forms.filter((form) => hasTerm(foldedCv, form));
  });
}

/** Compares stems, so "deliveries" finds "delivery" and "planlama" finds "planladım". */
function wordForms(foldedCv: string, foldedWord: string, language: TextLanguage): string[] {
  const wanted = stem(foldedWord, language);
  const sameStem = foldedCv.split(/[^\p{L}\p{N}]+/u).filter((word) => word !== "" && stem(word, language) === wanted);
  return hasTerm(foldedCv, foldedWord) ? [foldedWord, ...sameStem] : sameStem;
}

function knownSkills(foldedAd: string): Term[] {
  const terms: Term[] = [];
  for (const skill of SKILLS) {
    const { name, spellings } = skill;
    if (!spellings.some((spelling) => hasTerm(foldedAd, spelling))) continue;
    // "react native" already covers "react", but "github actions" does not cover "git"
    if (terms.some((term) => hasTerm(fold(term.name), fold(name)))) continue;

    const mentions = countMatches(foldedAd, new RegExp(escapeRegExp(spellings[0]), "g"));
    terms.push({
      name,
      spellings,
      score: KNOWN_SKILL_SCORE + mentions,
      formsInCv: (foldedCv) => skillForms(foldedCv, skill),
    });
  }
  return terms;
}

/** Same word or phrase, one inside the other ("google analytics"), or two forms of a word ("cashier", "cashiers"). */
function overlaps(a: string, b: string): boolean {
  const isWordForm = Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a));
  return isWordForm || hasTerm(a, b) || hasTerm(b, a);
}

function isCovered(terms: Term[], folded: string): boolean {
  return terms.some(({ name, spellings }) => [fold(name), ...spellings].some((known) => overlaps(known, folded)));
}

function tokenize(text: string, language: TextLanguage): string[] {
  const lowered = language === "tr" ? lowerTr(text) : text.toLowerCase();
  return lowered
    .replace(/[^\p{L}\p{N}+#./\s-]/gu, " ")
    .split(/\s+/)
    .map((word) => word.replace(/^[.\-/]+|[.\-/]+$/g, ""))
    .filter(
      (word) =>
        word.length > 1 && !STOP_WORDS.has(fold(word)) && !/^\d+$/.test(word) && !/^[a-z]\.[a-z]$/.test(word),
    );
}

/** For non-technical ads: fills the list with words the ad uses at least twice. */
function addFrequentWords(terms: Term[], jobAd: string): Term[] {
  const language = detectTextLanguage(jobAd);
  const counts = new Map<string, number>();
  for (const word of tokenize(jobAd, language)) counts.set(word, (counts.get(word) ?? 0) + 1);

  const ranked = [...counts].filter(([word, count]) => count >= 2 && word.length > 2).sort((a, b) => b[1] - a[1]);
  const result = [...terms];
  for (const [word, count] of ranked) {
    if (result.length >= MAX_FREQUENT_TERMS) break;
    const folded = fold(word);
    if (isCovered(result, folded)) continue;
    result.push({
      name: word,
      spellings: [folded],
      score: count,
      formsInCv: (foldedCv) => wordForms(foldedCv, folded, language),
    });
  }
  return result;
}

/** Capitalised mid-sentence names and abbreviations (Storyblok, SAP). They do not affect the score. */
function findOtherTerms(jobAd: string, terms: Term[]): string[] {
  const names = new Set<string>();
  for (const line of jobAd.split("\n")) {
    const words = line.split(/\s+/);
    words.forEach((word, index) => {
      const startsSentence = index === 0 || /[.!?:•–-]$/.test(words[index - 1]);
      if (startsSentence) return;

      const name = word.replace(/^[("'“‘]+|[)"'”’.,;:!?]+$/g, "");
      const isCompanyName = /['’]s$/.test(name);
      const looksLikeName = /^\p{Lu}/u.test(name) || /\d/.test(name);
      if (name.length < 2 || isCompanyName || !looksLikeName || /^\d+$/.test(name)) return;

      const folded = fold(name);
      if (folded.length < 2 || STOP_WORDS.has(folded) || LANGUAGE_WORDS.has(folded)) return;
      if (!isCovered(terms, folded)) names.add(name);
    });
  }
  return [...names].slice(0, MAX_OTHER_TERMS);
}

/** `cvForms` are the words of the CV that count as found keywords, folded. */
export function matchKeywords(jobAd: string, cvText: string): KeywordMatch & { cvForms: string[] } {
  const foldedCv = fold(cvText);
  const known = knownSkills(fold(jobAd));

  const { main, second } = detectLanguages(jobAd);
  // In other languages the most frequent words would be "und", "van" and the like
  const canUseFrequentWords = [main, second].every((language) => FREQUENT_WORD_LANGUAGES.includes(language));
  const terms = known.length < MIN_KNOWN_SKILLS && canUseFrequentWords ? addFrequentWords(known, jobAd) : known;
  // German capitalises every noun, so there a capital letter says nothing
  const otherTerms = main === "german" ? [] : findOtherTerms(jobAd, terms);
  const other = otherTerms.map((name) => ({ name, inCv: hasTerm(foldedCv, fold(name)) }));

  const picked = [...terms]
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_KEYWORDS)
    .map(({ name, formsInCv }) => ({ name, forms: formsInCv(foldedCv) }));
  const found = picked.filter(({ forms }) => forms.length > 0).map(({ name }) => name);
  const missing = picked.filter(({ forms }) => !forms.length).map(({ name }) => name);

  return {
    found,
    missing,
    other,
    percent: picked.length ? Math.round((found.length / picked.length) * 100) : null,
    cvForms: [...new Set(picked.flatMap(({ forms }) => forms))],
  };
}
