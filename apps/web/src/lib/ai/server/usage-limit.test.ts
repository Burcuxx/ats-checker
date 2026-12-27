import { expect, it } from "vitest";
import { createUsageLimit, visitorOf } from "./usage-limit";

const MORNING = new Date("2026-12-27T08:00:00Z");
const NEXT_DAY = new Date("2026-12-28T00:00:00Z");

it("limits each visitor and starts again the next day", () => {
  const count = createUsageLimit({ perVisitor: 2, total: 10 });
  expect([count("a", MORNING), count("a", MORNING), count("a", MORNING)]).toEqual([null, null, "visitorLimit"]);
  expect(count("b", MORNING)).toBeNull();
  expect(count("a", NEXT_DAY)).toBeNull();
});

it("limits all visitors together, and refused requests do not count", () => {
  const count = createUsageLimit({ perVisitor: 1, total: 2 });
  expect([count("a", MORNING), count("a", MORNING), count("b", MORNING)]).toEqual([null, "visitorLimit", null]);
  expect(count("c", MORNING)).toBe("dailyLimit");
});

it("refuses everything when the setting is not a number", () => {
  expect(createUsageLimit({ perVisitor: 1, total: Number("many") })("a", MORNING)).toBe("dailyLimit");
});

it("does not trust an address that the visitor made up", () => {
  const request = (address: string) => new Request("http://localhost", { headers: { "x-forwarded-for": address } });
  expect(visitorOf(request("1.1.1.1, 203.0.113.7"))).toBe("203.0.113.7");
  expect(visitorOf(new Request("http://localhost"))).toBe("unknown");
});
