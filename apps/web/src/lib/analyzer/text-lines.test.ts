import { describe, expect, it } from "vitest";
import { analyzeCv } from "./analyze";

const linesOf = (text: string, jobAd = "") =>
  analyzeCv({ text, file: null }, jobAd).textLines.map(({ parts, ...line }) => ({
    ...line,
    text: parts.map((part) => part.text).join(""),
    marks: parts.filter(({ mark }) => mark).map(({ text, mark }) => `${mark}: ${text}`),
  }));

const marksOf = (text: string, jobAd: string) => linesOf(text, jobAd).flatMap(({ marks }) => marks);

it("keeps every line of text and remembers the gaps", () => {
  expect(linesOf("\n\n  Ada Lane \nLondon\n\n\nEXPERIENCE\n")).toMatchObject([
    { text: "Ada Lane", afterGap: false, kind: "text" },
    { text: "London", afterGap: false, kind: "text" },
    { text: "EXPERIENCE", afterGap: true, kind: "heading" },
  ]);
  expect(linesOf("")).toEqual([]);
});

describe("weak bullets", () => {
  const weakLines = (text: string) =>
    linesOf(text)
      .filter(({ kind }) => kind === "weakBullet")
      .map(({ text }) => text);

  it("marks every line of a bullet that was split in two", () => {
    const cv = "EXPERIENCE\n- Responsible for the release\nprocess of the product.\n- Built 3 tools for 40 users in 2021.";
    expect(weakLines(cv)).toEqual(["- Responsible for the release", "process of the product."]);
  });

  it("does not mark the same sentence outside the experience section", () => {
    const sentence = "Responsible for the release process";
    expect(weakLines(`SUMMARY\n${sentence}\nEXPERIENCE\n- ${sentence}`)).toEqual([`- ${sentence}`]);
  });
});

describe("marks", () => {
  it("marks contact details", () => {
    expect(marksOf("ada@example.com | +44 20 7946 0958 | linkedin.com/in/ada\n2015 - 2019", "")).toEqual([
      "contact: ada@example.com",
      "contact: +44 20 7946 0958",
      "contact: linkedin.com/in/ada",
    ]);
  });

  it("marks keywords the way the CV writes them", () => {
    expect(marksOf("Built apps with ReactJS and node.js, reacted fast", "React, Node.js and Docker")).toEqual([
      "keyword: ReactJS",
      "keyword: node.js",
    ]);
  });

  it("marks Turkish capitals and suffixes", () => {
    expect(marksOf("FİGMA ve Salesforce'u, salesforceu", "Figma, Salesforce ve Docker")).toEqual([
      "keyword: FİGMA",
      "keyword: Salesforce",
      "keyword: salesforceu",
    ]);
  });

  it("marks other forms of a frequent word", () => {
    const jobAd = "You will plan deliveries for the store. The deliveries are daily.";
    expect(marksOf("Checked every delivery on time", jobAd)).toContain("keyword: delivery");
  });

  it("does not cut an email address at a keyword", () => {
    expect(marksOf("react@example.com", "React, Docker, Figma")).toEqual(["contact: react@example.com"]);
  });
});
