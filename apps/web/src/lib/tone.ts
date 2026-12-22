/** Status colors used across the UI. */
export type ScoreTone = "ok" | "warn" | "bad";
export type Tone = ScoreTone | "primary" | "neutral";

/** Maps a 0-100 score to a status color. */
export function toneOfScore(score: number): ScoreTone {
  if (score >= 80) return "ok";
  if (score >= 55) return "warn";
  return "bad";
}
