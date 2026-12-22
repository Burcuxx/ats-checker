import { ACTION_PHRASES_FOLDED, ENGLISH_VERB_FORMS, WEAK_PHRASES_FOLDED } from "./data/verbs";
import type { CvSections } from "./sections";
import { fold, splitWords, type TextLanguage } from "./text";
import type { BulletIssue } from "./types";

const MAX_BULLETS = 30;
const BULLET_MARK = /^[•\-*▪●◦–·►✓➢❖■□○]\s*/;
const SENTENCE_END = /[.!?;:]$/;
const CONTACT_INFO = /linkedin\.com|https?:|www\.|@|\.(com|net|org|de|io|tr)\b/;
const LINKS = /\s*(https?:\/\/\S+|www\.\S+|\S*linkedin\.com\/\S*)/gi;

const wordCountOf = (text: string) => text.split(/\s+/).length;

/** Bullets with a mark (•, -). Rejoins bullets that a PDF wrapped onto the next line. */
function markedBullets(lines: string[]): string[] {
  const bullets: string[] = [];
  let isOpen = false; // did the previous bullet stop mid-sentence?

  for (const line of lines) {
    if (BULLET_MARK.test(line)) {
      bullets.push(line.replace(BULLET_MARK, "").trim());
      isOpen = !SENTENCE_END.test(line);
    } else if (bullets.length && isOpen && /^[a-zçğıöşü(]/.test(line) && !CONTACT_INFO.test(line)) {
      bullets[bullets.length - 1] += ` ${line}`;
      isOpen = !SENTENCE_END.test(line);
    } else {
      isOpen = false;
    }
  }
  return bullets;
}

/** Without marks, long sentences in the experience section count as bullets. */
function unmarkedBullets(lines: string[]): string[] {
  const sentences: string[] = [];
  for (const line of lines) {
    const previous = sentences.at(-1);
    if (previous && !SENTENCE_END.test(previous) && /^[a-zçğıöşü(&]/.test(line)) {
      sentences[sentences.length - 1] = `${previous} ${line}`;
    } else {
      sentences.push(line);
    }
  }
  // Lines with a date range are job titles, not bullets
  return sentences.filter(
    (line) =>
      wordCountOf(line) >= 8 && !/(19|20)\d{2}\s*[–—-]/.test(line) && !/\|\s*\w+\s+(19|20)\d{2}/.test(line),
  );
}

/** Experience only: project and certificate lists are not judged as achievements. */
export function extractBullets({ top, byHeading }: CvSections): string[] {
  const marked = markedBullets(byHeading.experience ?? top);
  if (!marked.length) return unmarkedBullets(byHeading.experience ?? []).slice(0, MAX_BULLETS);

  return marked
    .map((bullet) => bullet.replace(LINKS, "").trim())
    .filter((bullet) => wordCountOf(bullet) >= 3)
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
