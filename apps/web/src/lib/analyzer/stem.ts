/** Words whose shorter form means something else: "marketing" is not "market". */
const KEEP = new Set(["marketing"]);

const MIN_STEM = 3;

/**
 * Reduces a folded English word to a rough stem so that two forms of it can be compared.
 * The result is not always a real word; only compare it with other stems.
 */
export function stem(word: string): string {
  if (KEEP.has(word)) return word;
  if (/i(es|ed)$/.test(word)) return word.replace(/i(es|ed)$/, "y");

  let stem = word;
  if (/(ing|ed)$/.test(word)) {
    const base = word.replace(/(ing|ed)$/, "").replace(/([^aeiouls])\1$/, "$1"); // planned → plan
    if (base.length >= MIN_STEM && /[aeiouy]/.test(base)) stem = base;
  } else if (/[^s]s$/.test(word)) {
    stem = word.slice(0, -1);
  }
  return stem.length > MIN_STEM ? stem.replace(/e$/, "") : stem; // schedule, scheduled → schedul
}
