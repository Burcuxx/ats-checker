/**
 * Lowercases for comparison and replaces curly apostrophes with straight ones.
 * JavaScript lowercases "İ" to "i" and a combining dot; without the dot, "İstanbul" equals "Istanbul".
 */
export const fold = (text: string) => text.toLowerCase().replace(/i\u0307/g, "i").replace(/[‘’]/g, "'");

export const foldAll = (texts: readonly string[]) => texts.map(fold);

export const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

/** Matches the terms (already folded) as whole words in text that was not folded; longer terms win. */
export function wholeWordPattern(foldedTerms: string[]): RegExp {
  const spellings = [...foldedTerms]
    .sort((a, b) => b.length - a.length)
    .map((term) => escapeRegExp(term).replace(/'/g, "['‘’]"));
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${spellings.join("|")})(?![\\p{L}\\p{N}])`, "giu");
}

/** Whole-word search: "java" ≠ "javascript", "ui" ≠ "build". Both arguments must already be folded. */
export const hasTerm = (haystack: string, term: string) =>
  new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegExp(term)}($|[^\\p{L}\\p{N}])`, "u").test(haystack);

/** Like hasTerm, but the word may continue: "localize" also finds "localizes". Returns the words it finds. */
export const wordsStartingWith = (haystack: string, prefix: string): string[] =>
  haystack.match(new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(prefix)}[\\p{L}\\p{N}]*`, "gu")) ?? [];

export const splitWords = (text: string) => text.split(/\s+/).filter(Boolean);

export const countMatches = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0;
