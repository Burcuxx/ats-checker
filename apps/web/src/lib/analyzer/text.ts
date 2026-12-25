export type TextLanguage = "tr" | "en";

export const lowerTr = (text: string) => text.toLocaleLowerCase("tr");

/**
 * Lowercases for comparison. Merges ı and i so that Turkish "I→ı" lowercasing does not break English words,
 * and curly apostrophes with straight ones.
 */
export const fold = (text: string) =>
  lowerTr(text).replace(/ı/g, "i").replace(/i\u0307/g, "i").replace(/[‘’]/g, "'");

export const foldAll = (texts: readonly string[]) => texts.map(fold);

export const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

/** Matches the terms (already folded) as whole words in text that was not folded; longer terms win. */
export function wholeWordPattern(foldedTerms: string[]): RegExp {
  const spellings = [...foldedTerms]
    .sort((a, b) => b.length - a.length)
    .map((term) => escapeRegExp(term).replace(/i/g, "[iıİI]").replace(/'/g, "['‘’]"));
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${spellings.join("|")})(?![\\p{L}\\p{N}])`, "giu");
}

/** Whole-word search: "java" ≠ "javascript", "ui" ≠ "build". Both arguments must already be folded. */
export const hasTerm = (haystack: string, term: string) =>
  new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegExp(term)}($|[^\\p{L}\\p{N}])`, "u").test(haystack);

/** Like hasTerm, but the word may continue: "figma" also finds "figmada". Returns the words it finds. */
export const wordsStartingWith = (haystack: string, prefix: string): string[] =>
  haystack.match(new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(prefix)}[\\p{L}\\p{N}]*`, "gu")) ?? [];

export const splitWords = (text: string) => text.split(/\s+/).filter(Boolean);

export const countMatches = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0;

/** True only when the text contains English function words, not merely because it is not Turkish. */
export const looksEnglish = (text: string) =>
  detectTextLanguage(text) === "en" && /\b(and|the|with|for|of)\b/i.test(text);

/** Turkish or English? Use detectLanguages for other languages. */
export function detectTextLanguage(text: string): TextLanguage {
  const lowered = text.toLowerCase();
  // Letters are counted before lowercasing, so that the I in "UI" is never taken for ı
  const turkish = countMatches(text, /[ğĞşŞıİçÇ]/g) + countMatches(lowered, /\b(ve|ile|için|bir)\b/g) * 2;
  const english = countMatches(lowered, /\b(and|the|with|for|of|to|in|from|by)\b/g) * 2;
  return turkish > english ? "tr" : "en";
}
