import { FUNCTION_WORDS, LANGUAGE_NAMES, type LanguageKey } from "./data/languages";
import { fold } from "./text";

const MIN_FUNCTION_WORDS = 8;
const NORDIC: LanguageKey[] = ["swedish", "danish", "norwegian"];

const LANGUAGE_WORDS = new Set(Object.values(LANGUAGE_NAMES).flat());

const AFTER_VERB = /^(your|the|our|up|off|and refine)\b/i;
/** The end of a list item or a separator: "Polish (native)", "Polish – B2". */
const END_OF_NAME = /^($|[\n.;:/|()–—-])/;
/** "Polish native" is a level, but "Polish native apps" is an instruction. */
const LEVEL =
  /^([a-c][12]|native|fluent|basic|intermediate|advanced|proficient|conversational|mother tongue|language|speak\p{L}*)(?=[ \t]*($|[^\p{L} \t]|speaker|level|proficiency))/iu;
const LEVEL_BEFORE = /\b(native|fluent|fluent in|basic|speak)$/i;

const isLanguageWord = (word: string | undefined) => word !== undefined && LANGUAGE_WORDS.has(fold(word));

/** Is "Polish" the language or the verb? A line or sentence that starts with it is usually an instruction. */
export function mentionsPolishLanguage(text: string): boolean {
  for (const match of text.matchAll(/\bpolish\b/gi)) {
    const before = text.slice(0, match.index).replace(/[ \t]+$/, "");
    const after = text.slice(match.index + match[0].length).replace(/^[ \t]+/, "");
    if (AFTER_VERB.test(after)) continue;

    const nextItem = after.replace(/^([,&]|and\b|or\b)[ \t]*/i, "");
    const isNextToLanguage =
      isLanguageWord(nextItem.match(/^\p{L}+/u)?.[0]) || isLanguageWord(before.match(/(\p{L}+)([ \t]*[,&/|]|[ \t]+(and|or))?$/iu)?.[1]);
    if (isNextToLanguage || LEVEL.test(nextItem) || LEVEL_BEFORE.test(before)) return true;

    const isCapitalised = match[0].startsWith("P");
    const startsSentence = !before || /[.!?:;•\-–\n]$/.test(before);
    if (isCapitalised && (!startsSentence || END_OF_NAME.test(after))) return true;
  }
  return false;
}

export type DetectedLanguages = {
  /** The main language, or null when the text is too short. */
  main: LanguageKey | null;
  /** Set when a significant part of the text is in another language. */
  second: LanguageKey | null;
};

/** Detects languages by counting each one's most common function words. */
export function detectLanguages(text: string): DetectedLanguages {
  const textWords = fold(text).split(/[^\p{L}]+/u).filter(Boolean);
  const [first, ...others] = FUNCTION_WORDS.map(({ language, words }) => ({
    language,
    count: textWords.filter((word) => words.has(word)).length,
  })).sort((a, b) => b.count - a.count);

  if (first.count < MIN_FUNCTION_WORDS) return { main: null, second: null };

  // Nordic languages look alike, so a close result between them is not a second language
  const second = others.find(
    ({ language, count }) =>
      count >= MIN_FUNCTION_WORDS &&
      count >= first.count * 0.3 &&
      !(NORDIC.includes(language) && NORDIC.includes(first.language)),
  );
  return { main: first.language, second: second?.language ?? null };
}

/** Also accepts a text that is too short to detect, as long as it has an English function word. */
export function looksEnglish(text: string): boolean {
  const { main } = detectLanguages(text);
  return main === "english" || (main === null && /\b(and|the|with|for|of)\b/i.test(text));
}
