import type { TextLanguage } from "./text";

/** Words whose shorter form means something else: "marketing" is not "market". */
const KEEP = new Set(["marketing"]);

const TURKISH_ENDING =
  /(larin|lerin|lari|leri|lar|ler|dan|den|tan|ten|da|de|ta|te|nin|nun|nün|in|un|ün|si|su|sü|i|u|ü|mak|mek|ma|me|[dt][iuü][mk]?)$/;
const MIN_TURKISH_STEM = 5;
const MIN_ENGLISH_STEM = 3;

function stemEnglish(word: string): string {
  if (/i(es|ed)$/.test(word)) return word.replace(/i(es|ed)$/, "y");

  let stem = word;
  if (/(ing|ed)$/.test(word)) {
    const base = word.replace(/(ing|ed)$/, "").replace(/([^aeiouls])\1$/, "$1"); // planned → plan
    if (base.length >= MIN_ENGLISH_STEM && /[aeiouy]/.test(base)) stem = base;
  } else if (/[^s]s$/.test(word)) {
    stem = word.slice(0, -1);
  }
  return stem.length > MIN_ENGLISH_STEM ? stem.replace(/e$/, "") : stem; // schedule, scheduled → schedul
}

/** Turkish words can carry several endings: satış-lar-ı-nda. */
function stemTurkish(word: string): string {
  const shorter = word.replace(TURKISH_ENDING, "");
  return shorter === word || shorter.length < MIN_TURKISH_STEM ? word : stemTurkish(shorter);
}

/**
 * Reduces a folded word to a rough stem so that two forms of it can be compared.
 * The result is not always a real word; only compare it with other stems.
 */
export function stem(word: string, language: TextLanguage): string {
  if (KEEP.has(word)) return word;
  return language === "tr" ? stemTurkish(word) : stemEnglish(word);
}
