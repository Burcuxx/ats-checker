import { expect, it } from "vitest";
import { experienceYears } from "./experience";

const TODAY = new Date("2026-06-15");

it.each([
  ["a finished job", ["Jan 2020 - Dec 2021"], 2],
  ["an ongoing job", ["Jan 2025 – Present"], 1.5],
  ["a job that ends this year without a month", ["2023 - 2026"], 3.5],
  ["a job with a planned end date", ["01/2026 - 12/2027"], 0.5],
  ["overlapping jobs once", ["Jan 2020 - Dec 2021", "Jan 2021 - Dec 2022"], 3],
  ["Turkish month abbreviations", ["Haz 2022 - Kas 2022"], 0.5],
  ["Turkish months typed without Turkish letters", ["Subat 2022 - Temmuz 2022"], 0.5],
  ["Swedish months", ["mars 2020 - mars 2021"], 1.1],
  ["French months", ["septembre 2020 - février 2021"], 0.5],
  ["Portuguese months", ["Janeiro 2020 - Junho 2020"], 0.5],
  ["Spanish months", ["Septiembre 2020 - Febrero 2021"], 0.5],
  ["Sept as September", ["Sept 2021 - Feb 2022"], 0.5],
])("counts %s", (_, lines, years) => {
  expect(experienceYears(lines, TODAY)).toBe(years);
});

it("does not read other words as months", () => {
  expect(experienceYears(["Market 2020 - Dec 2020"], TODAY)).toBe(1);
});

it.each([[["No dates here"]], [["2030 - 2031"]]])("returns null for %j", (lines) => {
  expect(experienceYears(lines, TODAY)).toBeNull();
});
