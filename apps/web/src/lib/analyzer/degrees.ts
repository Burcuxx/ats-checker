import type { DegreeLevel } from "./types";

/**
 * From the highest level to the lowest.
 * Only degree phrases count: "Master.dev", "Scrum Master" and "mastering" are not degrees.
 */
const DEGREES: { level: DegreeLevel; pattern: RegExp }[] = [
  { level: 3, pattern: /(\bdoktora|\bph\.?\s?d\b|\bdoctorate\b|\bdoctoral\b)/ },
  {
    level: 2,
    pattern:
      /(y[uü]ksek lisans|(?<!scrum )\bmaster'?s?\s+(degree|of|in)\b|\bm\.?sc\b|\bm\.?eng\b|\bmba\b|\bm\.a\.|(?<!scrum )\bmaster'?s\b(?!\.))/,
  },
  {
    level: 1,
    pattern:
      /((?<!y[uü]ksek )(?<!ön )\blisans\b|\bbachelor|\bb\.?sc\b|\bb\.?eng\b|\bb\.a\.|\bba\s+(degree|in|\()|\bundergraduate degree\b)/,
  },
  { level: 0.5, pattern: /((^|[^\p{L}])ön ?lisans|\bonlisans|\bassociate'?s? degree|\bassociate of)/u },
];

/** Phrases without a level ("university graduate") count as a bachelor's degree. */
const GENERIC_DEGREE = /(üniversite|university|\bdegree\b|mezun|mühendisliği|fakültesi)/;

/** The degrees mentioned in a text, highest first. */
function mentionedDegrees(foldedText: string): DegreeLevel[] {
  const levels = DEGREES.filter(({ pattern }) => pattern.test(foldedText)).map(({ level }) => level);
  return levels.length || !GENERIC_DEGREE.test(foldedText) ? levels : [1];
}

/** The highest degree in the CV, or 0. */
export const highestDegree = (foldedCv: string) => mentionedDegrees(foldedCv)[0] ?? 0;

/** The lowest degree the ad accepts, or 0: a bachelor's is enough for "Bachelor's or Master's". */
export const lowestDegree = (foldedAd: string) => mentionedDegrees(foldedAd).at(-1) ?? 0;
