import { describe, expect, it } from "vitest";
import { findInventedFacts } from "./facts";

const CV = "Built 4 apps with React and TypeScript for 1,200 users. Cut loading time by 35%.";

describe("findInventedFacts", () => {
  it.each([
    ["Built 4 React apps for 1200 users"],
    ["Cut loading time by 35% with TypeScript"],
    ["Built apps used by [number] customers"],
  ])("accepts what the CV says: %s", (text) => {
    expect(findInventedFacts(text, CV)).toEqual([]);
  });

  it("finds numbers and skills that the CV does not have", () => {
    expect(findInventedFacts("Built 12 React apps on Kubernetes and cut costs by 35%", CV)).toEqual(["12", "Kubernetes"]);
  });

  it("does not take 3.5 for 35", () => {
    expect(findInventedFacts("Raised sales by 35% and led a team of 12", "Grew sales by 3.5% and margin by 1.2%")).toEqual(["35", "12"]);
  });
});
