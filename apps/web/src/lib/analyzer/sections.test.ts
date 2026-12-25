import { describe, expect, it } from "vitest";
import { headingOf, splitSections } from "./sections";

describe("headingOf", () => {
  it.each([
    ["WORK EXPERIENCE", "experience"],
    ["Technical Skills:", "skills"],
    ["İŞ DENEYİMİ", "experience"],
    ["Projects", "other"],
    ["Project Management", "other"],
    ["Uzmanlık", "skills"],
    ["Leadership Experience", "experience"],
    ["Developer Experience", "experience"],
  ])("recognises %s as a heading", (line, section) => {
    expect(headingOf(line)).toBe(section);
  });

  it.each([
    "Project Manager",
    "PROJECT MANAGER",
    "Project Manager, Acme",
    "Education Consultant",
    "Project Lead",
    "Proje Yöneticisi",
    "Eğitim Uzmanı",
    "Proje Müdürü",
    "Project Accountant",
    "Project Associate",
    "Proje Mimarı",
  ])("does not mistake the job title %s for a heading", (line) => {
    expect(headingOf(line)).toBeNull();
  });
});

it("keeps the bullets under a job title in the experience section", () => {
  const { byHeading } = splitSections("EXPERIENCE\nProject Manager\n• Led 4 projects");
  expect(byHeading.experience).toEqual([
    { text: "Project Manager", index: 1 },
    { text: "• Led 4 projects", index: 2 },
  ]);
});
