import { describe, expect, it } from "vitest";
import { headingOf, splitSections } from "./sections";

describe("headingOf", () => {
  it.each([
    ["WORK EXPERIENCE", "experience"],
    ["Technical Skills:", "skills"],
    ["Areas of Expertise", "skills"],
    ["Projects", "other"],
    ["Hobbies", "other"],
    ["EXPERİENCE", "experience"],
    ["Project Management", "other"],
    ["Leadership Experience", "experience"],
    ["Developer Experience", "experience"],
    ["Contact", "contact"],
    ["CONTACT DETAILS:", "contact"],
  ])("recognises %s as a heading", (line, section) => {
    expect(headingOf(line)).toBe(section);
  });

  it.each([
    "Project Manager",
    "PROJECT MANAGER",
    "Project Manager, Acme",
    "Education Consultant",
    "Project Lead",
    "Project Accountant",
    "Project Associate",
    "Contact Tracing",
    "Point of Contact",
  ])("does not mistake %s for a heading", (line) => {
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

it("does not start a new section at the contact details", () => {
  const { top, byHeading } = splitSections("Contact\nada@example.com\nExperience\n• Led 4 projects\nContact\n• Hired 3 people");
  expect(top.map(({ text }) => text)).toEqual(["ada@example.com"]);
  expect(byHeading.experience?.map(({ text }) => text)).toEqual(["• Led 4 projects", "• Hired 3 people"]);
});
