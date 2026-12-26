import { expect, it } from "vitest";
import { highestDegree, lowestDegree } from "./degrees";
import { fold } from "./text";

it.each([
  ["Master's degree", 2],
  ["Master’s degree", 2],
  ["Master of Science", 2],
  ["BSc Computer Science", 1],
  ["PhD in Physics", 3],
  ["Associate degree", 0.5],
  ["University graduate", 1],
  ["Scrum Master in Berlin", 0],
  ["Scrum Master", 0],
])("reads the level of %s", (text, level) => {
  expect(highestDegree(fold(text))).toBe(level);
});

it("asks for the lowest degree the ad accepts", () => {
  expect(lowestDegree(fold("Bachelor’s or Master’s degree"))).toBe(1);
});
