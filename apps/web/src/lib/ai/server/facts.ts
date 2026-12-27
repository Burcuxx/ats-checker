import { skillsMissingFrom } from "@/lib/analyzer/keywords";

/** Where the visitor has to fill in something the CV does not say: "by [number]%". */
const PLACEHOLDER = /\[[^\]]*\]/g;
const NUMBER = /\d+(?:[.,]\d+)*/g;

/** "1,200" is 1200, and "3,5" is 3.5. */
const normalise = (number: string) => number.replace(/[.,](?=\d{3}(?!\d))/g, "").replaceAll(",", ".");

const numbersIn = (text: string) => (text.match(NUMBER) ?? []).map(normalise);

/**
 * Finds numbers and skills that are not in the CV. This costs nothing and does not depend on the model, whose own
 * check understands the other claims ("led a team").
 */
export function findInventedFacts(text: string, cv: string): string[] {
  const written = text.replace(PLACEHOLDER, " ");
  const known = new Set(numbersIn(cv));
  const numbers = numbersIn(written).filter((number) => !known.has(number));
  return [...new Set([...numbers, ...skillsMissingFrom(cv, written)])];
}
