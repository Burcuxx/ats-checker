import { ACTION_PHRASES_FOLDED, ENGLISH_VERB_FORMS, WEAK_PHRASES_FOLDED } from "./data/verbs";
import type { CvLine, CvSections } from "./sections";
import { fold, splitWords, type TextLanguage } from "./text";
import type { BulletIssue } from "./types";

const MAX_BULLETS = 30;
const BULLET_MARK = /^[•\-*▪●◦–·►✓➢❖■□○]\s*/;
const SENTENCE_END = /[.!?;:]$/;
const CONTACT_INFO = /linkedin\.com|https?:|www\.|@|\.(com|net|org|de|io|tr)\b/;
const LINKS = /\s*(https?:\/\/\S+|www\.\S+|\S*linkedin\.com\/\S*)/gi;

/** A bullet and the lines of the CV it was read from. */
type FoundBullet = { text: string; lineIndexes: number[] };

const wordCountOf = (text: string) => text.split(/\s+/).length;

/** Bullets with a mark (•, -). Rejoins bullets that a PDF wrapped onto the next line. */
function markedBullets(lines: CvLine[]): FoundBullet[] {
  const bullets: FoundBullet[] = [];
  let isOpen = false; // did the previous bullet stop mid-sentence?

  for (const { text: line, index } of lines) {
    const previous = bullets.at(-1);
    if (BULLET_MARK.test(line)) {
      bullets.push({ text: line.replace(BULLET_MARK, "").trim(), lineIndexes: [index] });
      isOpen = !SENTENCE_END.test(line);
    } else if (previous && isOpen && /^[a-zçğıöşü(]/.test(line) && !CONTACT_INFO.test(line)) {
      previous.text += ` ${line}`;
      previous.lineIndexes.push(index);
      isOpen = !SENTENCE_END.test(line);
    } else {
      isOpen = false;
    }
  }
  return bullets;
}

/** Without marks, long sentences in the experience section count as bullets. */
function unmarkedBullets(lines: CvLine[]): FoundBullet[] {
  const sentences: FoundBullet[] = [];
  for (const { text: line, index } of lines) {
    const previous = sentences.at(-1);
    if (previous && !SENTENCE_END.test(previous.text) && /^[a-zçğıöşü(&]/.test(line)) {
      previous.text += ` ${line}`;
      previous.lineIndexes.push(index);
    } else {
      sentences.push({ text: line, lineIndexes: [index] });
    }
  }
  // Lines with a date range are job titles, not bullets
  return sentences.filter(
    ({ text }) =>
      wordCountOf(text) >= 8 && !/(19|20)\d{2}\s*[–—-]/.test(text) && !/\|\s*\w+\s+(19|20)\d{2}/.test(text),
  );
}

/** Experience only: project and certificate lists are not judged as achievements. */
export function extractBullets({ top, byHeading }: CvSections): FoundBullet[] {
  const marked = markedBullets(byHeading.experience ?? top);
  if (!marked.length) return unmarkedBullets(byHeading.experience ?? []).slice(0, MAX_BULLETS);

  return marked
    .map((bullet) => ({ ...bullet, text: bullet.text.replace(LINKS, "").trim() }))
    .filter(({ text }) => wordCountOf(text) >= 3)
    .slice(0, MAX_BULLETS);
}

const lettersOnly = (word = "") => fold(word).replace(/[^\p{L}]/gu, "");

/** The action comes last in Turkish ("geliştirdim") and first in English ("Developed"). */
function hasAction(bullet: string, words: string[], language: TextLanguage): boolean {
  if (language === "tr") {
    const isPastTense = /(d[ıiuü]m|t[ıiuü]m|d[ıiuü]k|t[ıiuü]k|d[ıiuü]|t[ıiuü])$/.test(lettersOnly(words.at(-1)));
    return isPastTense || ACTION_PHRASES_FOLDED.some((phrase) => fold(bullet).includes(phrase));
  }
  const first = lettersOnly(words[0]);
  return ENGLISH_VERB_FORMS.has(first) || /ed$/.test(first);
}

export function judgeBullet(bullet: string, language: TextLanguage): BulletIssue[] {
  const words = splitWords(bullet);
  const folded = fold(bullet);
  const issues: BulletIssue[] = [];

  if (!/\d/.test(bullet)) issues.push("noNumber");

  if (WEAK_PHRASES_FOLDED.some((phrase) => folded.includes(phrase))) issues.push("weak");
  else if (!hasAction(bullet, words, language)) issues.push("noVerb");

  if (words.length > 40) issues.push("long");
  else if (words.length < 6) issues.push("short");

  return issues;
}
