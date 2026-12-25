import { describe, expect, it } from "vitest";
import type { Requirement } from "./analyzer";
import { verdictOf } from "./report-level";

const withoutJobAd = (score: number) => verdictOf({ score, keywords: null, requirements: null });
const withJobAd = (score: number, percent: number | null, requirements: Requirement[] = []) =>
  verdictOf({ score, keywords: { found: [], missing: [], other: [], percent }, requirements });

describe("verdictOf", () => {
  it("follows the score when there is no job ad", () => {
    expect([80, 79, 54].map((score) => withoutJobAd(score).level)).toEqual(["ok", "warn", "bad"]);
    expect(withoutJobAd(80).subject).toBe("cv");
  });

  it("needs half of the keywords for the best level", () => {
    expect(withJobAd(85, 49)).toEqual({ level: "warn", subject: "job" });
    expect(withJobAd(85, 50)).toEqual({ level: "ok", subject: "job" });
  });

  it("needs every requirement for the best level, but ignores unclear ones", () => {
    expect(withJobAd(95, 100, [{ id: "license", status: "miss" }]).level).toBe("warn");
    expect(withJobAd(95, 100, [{ id: "years", status: "unknown", needed: 3, found: null }]).level).toBe("ok");
  });

  it("says nothing about the job when the ad has nothing to compare", () => {
    expect(withJobAd(85, null)).toEqual({ level: "ok", subject: "cv" });
    expect(withJobAd(85, null, [{ id: "license", status: "miss" }])).toEqual({ level: "warn", subject: "job" });
  });

  it("blames the job match for a low score only when few keywords match", () => {
    expect(withJobAd(40, 10, [{ id: "license", status: "miss" }])).toEqual({ level: "bad", subject: "job" });
    expect(withJobAd(44, 100)).toEqual({ level: "bad", subject: "cv" });
  });
});
