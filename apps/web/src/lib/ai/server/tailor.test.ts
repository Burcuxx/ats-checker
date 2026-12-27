import { describe, expect, it } from "vitest";
import type { Ask } from "./claude";
import { writeCoverLetter } from "./cover-letter";
import type { Embed } from "./embedder";
import { tailorCv } from "./tailor";

const CV = `Ada Lane
EXPERIENCE
Web developer, Harbour Shop, 2020 - 2024
• Built 4 web shops with React and TypeScript
• Helped the support team with questions about orders
• Wrote unit tests for the checkout page`;
const JOB_AD = "React developer. You know React, testing and Kubernetes.";

/** Texts with the same words get similar vectors. */
const VOCABULARY = ["react", "tests", "testing", "kubernetes", "support", "typescript"];
const embed: Embed = async (_, texts) =>
  texts.map((text) => VOCABULARY.map((word) => (text.toLowerCase().includes(word) ? 1 : 0)));

const job = { jobTitle: "React developer", requirements: ["React", "Testing", "Kubernetes"] };

/** Answers the questions of the graph in order, and keeps them. */
function script(...answers: unknown[]) {
  const prompts: string[] = [];
  const ask = (async ({ prompt }) => {
    prompts.push(prompt);
    if (!answers.length) throw new Error("Too many questions");
    return answers.shift();
  }) as Ask;
  return { tools: { ask, embed, searchGuide: async () => [["Advice: be clear"]] }, prompts, answers };
}

const suggestion = (bullet: number, text: string, requirement = "React") => ({ bullet, text, requirement });
const noProblems = { problems: [] };

describe("tailorCv", () => {
  it("returns supported suggestions next to the original line", async () => {
    const draft = { suggestions: [suggestion(0, "Developed 4 React web shops in TypeScript")], gaps: ["Kubernetes"] };
    const { tools, prompts, answers } = script(job, draft, noProblems);

    expect(await tailorCv(tools, { cv: CV, jobAd: JOB_AD })).toEqual({
      suggestions: [
        {
          original: "Built 4 web shops with React and TypeScript",
          text: "Developed 4 React web shops in TypeScript",
          requirement: "React",
        },
      ],
      gaps: ["Kubernetes"],
    });
    expect(answers).toEqual([]);
    expect(prompts[1]).toContain("- React\n    closest line in the CV: • Built 4 web shops with React and TypeScript");
  });

  it("asks for one correction when the draft invents something", async () => {
    const invented = { suggestions: [suggestion(0, "Built 9 React shops on Kubernetes")], gaps: [] };
    const corrected = { suggestions: [suggestion(0, "Built 4 React web shops")], gaps: [] };
    const { tools, prompts } = script(job, invented, noProblems, corrected, noProblems);

    const { suggestions } = await tailorCv(tools, { cv: CV, jobAd: JOB_AD });
    expect(suggestions.map(({ text }) => text)).toEqual(["Built 4 React web shops"]);
    expect(prompts[3]).toContain('does not support "9"');
    expect(prompts[3]).toContain('does not support "Kubernetes"');
  });

  it("drops a suggestion that still claims too much after the correction", async () => {
    const draft = {
      suggestions: [suggestion(0, "Built 4 React web shops"), suggestion(1, "Led the support team", "Support")],
      gaps: [],
    };
    const problem = { problems: [{ part: 1, claim: "Led the support team" }] };
    const { tools, answers } = script(job, draft, problem, draft, problem);

    const { suggestions } = await tailorCv(tools, { cv: CV, jobAd: JOB_AD });
    expect(suggestions.map(({ text }) => text)).toEqual(["Built 4 React web shops"]);
    expect(answers).toEqual([]);
  });

  it("ignores bullets that do not exist, repeated ones and unchanged lines", async () => {
    const draft = {
      suggestions: [
        suggestion(7, "Something else entirely"),
        suggestion(2, "Wrote unit tests for the checkout page"),
        suggestion(0, "Built 4 React web shops"),
        suggestion(0, "Built 4 shops"),
      ],
      gaps: [],
    };
    const { tools } = script(job, draft, noProblems);
    expect((await tailorCv(tools, { cv: CV, jobAd: JOB_AD })).suggestions).toHaveLength(1);
  });

  it("asks nothing when the CV has no bullets", async () => {
    const { tools, prompts } = script();
    expect(await tailorCv(tools, { cv: "Ada Lane", jobAd: JOB_AD })).toEqual({ suggestions: [], gaps: [] });
    expect(prompts).toEqual([]);
  });
});

describe("writeCoverLetter", () => {
  const write = (jobAd: string, motivation: string, ...paragraphs: string[]) => {
    const { tools, prompts } = script(job, ...paragraphs.map((text) => ({ paragraphs: [text] })));
    return writeCoverLetter(tools, { cv: CV, jobAd, motivation }).then((response) => ({ ...response, prompts }));
  };

  it("adds the greeting and leaves confident wording alone", async () => {
    const text = "Working on 4 web shops prepared me to plan releases.";
    const { letter, notInCv, prompts } = await write(JOB_AD, "", text);
    expect(letter).toBe(`Dear Hiring Manager,\n\n${text}\n\nKind regards,\n[Your name]`);
    expect(notInCv).toEqual([]);
    expect(prompts).toHaveLength(2);
  });

  it("asks for one correction of invented numbers and skills, and returns what stays", async () => {
    const { notInCv, prompts } = await write(JOB_AD, "", "I led 12 people.", "I led 12 people with Docker.");
    expect(prompts).toHaveLength(3);
    expect(prompts[2]).toContain("- 12");
    expect(notInCv).toEqual(["12", "Docker"]);
  });

  it.each([
    ["Your platform runs 24/7 on Docker.", []],
    ["I would like to learn Docker.", []],
    ["I have used Docker for years.", ["Docker"]],
  ])("tells the skills of the ad from those of the candidate: %s", async (text, expected) => {
    expect((await write("Our platform runs 24/7 on Docker", "", text, text)).notInCv).toEqual(expected);
  });

  it("accepts facts from the candidate's own words", async () => {
    expect((await write(JOB_AD, "I ran 3 meetups about Vue", "I ran 3 meetups about Vue.")).notInCv).toEqual([]);
  });
});
