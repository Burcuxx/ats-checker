import { expect, it } from "vitest";
import { contentChecks } from "./checks";

it.each([
  ["200 users", 1],
  ["1,200 customers", 1],
  ["500 € saved", 1],
  ["£500 saved", 1],
  ["£20k budget", 1],
  ["35% faster, 3 million users", 2],
  ["$2.5M, €1.2 million, ₺3,5 million and £1.5m", 4],
  ["20 meetings, 5 kilometres", 0],
])("counts the results in %j", (text, count) => {
  expect(contentChecks(text, [])).toContainEqual(expect.objectContaining({ id: "metrics", params: { count } }));
});

it("reads a very long number without slowing down", () => {
  const start = performance.now();
  contentChecks("9".repeat(20_000), []);
  expect(performance.now() - start).toBeLessThan(1000);
});
