import { describe, expect, it } from "vitest";
import { buildActionPlan, type Fix } from "./action-plan";
import type { Check, CheckStatus, Requirement } from "./types";

const check = (id: string, status: CheckStatus, weight: number, ratio?: number) =>
  ({ id, status, weight, ratio, category: "format", params: {} }) as unknown as Check;

const idOf = (fix: Fix) => {
  if (fix.type === "check") return fix.check.id;
  return fix.type === "requirement" ? fix.requirement.id : fix.type;
};

const idsOf = (checks: Check[], requirements: Requirement[] | null = null, missingKeywords: string[] = []) => {
  const keywords = requirements && { found: ["React"], missing: missingKeywords, other: [], percent: 50 };
  return buildActionPlan({ checks, keywords, requirements }).map(idOf);
};

describe("buildActionPlan", () => {
  it("leaves out passed checks and requirements the CV meets", () => {
    const requirements: Requirement[] = [
      { id: "license", status: "ok" },
      { id: "years", status: "unknown", needed: 3, found: null },
    ];
    expect(idsOf([check("readable", "pass", 25)], requirements)).toEqual([]);
  });

  it("puts critical checks first, then what the job ad asks for, then warnings", () => {
    const checks = [check("images", "warn", 5), check("tables", "fail", 10)];
    const ids = idsOf(checks, [{ id: "license", status: "miss" }], ["Docker"]);
    expect(ids).toEqual(["tables", "license", "keywords", "images"]);
  });

  it("suggests adding a job ad before the warnings", () => {
    const checks = [check("images", "warn", 5), check("jobAd", "warn", 0), check("tables", "fail", 10)];
    expect(idsOf(checks)).toEqual(["tables", "jobAd", "images"]);
  });

  it("orders checks by the points they cost", () => {
    // 15 * (1 - 0.9) = 1.5 points, 5 * 0.5 = 2.5 points, 12 * (1 - 0.2) = 9.6 points
    const checks = [check("bulletNumbers", "warn", 15, 0.9), check("images", "warn", 5), check("metrics", "warn", 12, 0.2)];
    expect(idsOf(checks)).toEqual(["metrics", "images", "bulletNumbers"]);
  });
});
