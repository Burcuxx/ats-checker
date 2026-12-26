import { describe, expect, it } from "vitest";
import { matchKeywords } from "./keywords";

describe("matchKeywords", () => {
  it("does not match a skill on its first letters", () => {
    const jobAd = "Salesforce, Directus, Contentful, microservices, Cloudflare, serverless and responsive design";
    const cv = "Sales director responsible for content, Microsoft Office, cloud storage and servers";
    expect(matchKeywords(jobAd, cv)).toMatchObject({ found: [], percent: 0 });
  });

  it.each([
    ["microservices", "microservice architecture"],
    ["payments", "payment gateway"],
    ["prototyping", "built a prototype"],
    ["wireframing", "drew a wireframe"],
    ["debugging", "debugged a crash"],
    ["mentoring", "mentorship"],
    ["accessibility", "accessible forms"],
    ["documentation", "documented the API"],
    ["design tokens", "a design token"],
    ["animation", "animate page transitions"],
    ["i18n", "localized the app"],
    ["progressive web app", "progressive web apps"],
  ])("finds %s in a CV that says %j", (skill, cv) => {
    expect(matchKeywords(`${skill}, Zustand, Redux`, cv).found).toHaveLength(1);
  });

  it.each([
    ["Excel", "She excels at sales"],
    ["Ruby on Rails", "Rail industry"],
    ["Java", "JavaScript"],
  ])("does not find %s in a CV that says %j", (skill, cv) => {
    expect(matchKeywords(`${skill}, Zustand, Redux`, cv).found).toEqual([]);
  });

  it("knows the terms of an ad for an AI engineer", () => {
    const jobAd =
      "Build AI agents with LangChain or LangGraph. Experience with RAG, vector stores, MCP and prompt engineering.";
    const cv = "AI engineer. Built an MCP server with retrieval-augmented generation on pgvector";
    const { found, missing } = matchKeywords(jobAd, cv);
    expect(found.sort()).toEqual(["AI", "MCP", "RAG", "Vector database"]);
    expect(missing.sort()).toEqual(["Agentic systems", "LangChain", "LangGraph", "Prompt engineering"]);
  });

  it.each(["Report the RAG status weekly", "MCP or MCSA certification", "Fine-tuning campaigns"])(
    "does not take %j for an AI skill",
    (requirement) => {
      const skills = "Excel, Jira, Scrum";
      expect(matchKeywords(`${requirement}. ${skills}`, skills)).toMatchObject({ missing: [], percent: 100 });
    },
  );

  it("still counts AI in an ad that also asks for generative AI", () => {
    const { found, missing } = matchKeywords("We use AI and generative AI tools with React and Git.", "AI, React, Git");
    expect(found.sort()).toEqual(["AI", "Git", "React"]);
    expect(missing).toEqual(["GenAI"]);
  });

  it("matches every form of a word in a non-technical ad", () => {
    const words = "drivers reports invoices vehicles deliveries cleaning training planning";
    const cv = "driver, report, invoice, vehicle, delivery, cleaned, trained, planned";
    expect(matchKeywords(`${words}\n${words}`, cv)).toMatchObject({ missing: [], percent: 100 });
  });

  it("does not take 'market' for marketing", () => {
    expect(matchKeywords("marketing events\nmarketing events", "Worked at a market").found).toEqual([]);
  });

  it("matches other forms of frequent words in non-technical ads", () => {
    const jobAd = "scheduling cashiers and merchandising\nscheduling cashiers and merchandising";
    const { found, missing } = matchKeywords(jobAd, "Scheduled 12 people and trained a cashier");
    expect(found.sort()).toEqual(["cashiers", "scheduling"]);
    expect(missing).toEqual(["merchandising"]);
  });

  it("lists a product name even when it contains the letters of a known skill", () => {
    const names = matchKeywords("We use AI and Mailchimp, Docker, React", "").other.map(({ name }) => name);
    expect(names).toContain("Mailchimp");
  });

  it("lists names that are not known skills, but not the nouns of a German ad", () => {
    expect(matchKeywords("We use React with Contoso.", "Contoso").other).toEqual([{ name: "Contoso", inCv: true }]);
    const germanAd =
      "Wir suchen einen Entwickler mit Erfahrung in React und Docker für unser Team. Sie arbeiten mit der Entwicklung und sind für die Funktionen verantwortlich.";
    expect(matchKeywords(germanAd, "").other).toEqual([]);
  });

  it("uses only known skills in ads that are partly in another language", () => {
    const germanAd =
      "Wir suchen einen Entwickler mit React für unser Team. Wir arbeiten mit Kunden und wir sind für die Entwicklung verantwortlich, und die Arbeit ist gut.";
    const mixedAd = `We need a developer with Docker for the team and the office in the city.\nWij zoeken een ontwikkelaar met ervaring van het vak en een team van de stad, met een plan voor de klant.`;
    expect(matchKeywords(germanAd, "React")).toMatchObject({ found: ["React"], missing: [], percent: 100 });
    expect(matchKeywords(mixedAd, "")).toMatchObject({ missing: ["Docker"], percent: 0 });
  });

  it("does not take a common word for a skill, however often the ad repeats it", () => {
    const jobAd = "Minimum 2 years in a shop. A minimum of 3 shifts in the shop.";
    expect(matchKeywords(jobAd, "").missing).not.toContain("minimum");
  });

  it("finds a name typed with a Turkish capital", () => {
    const jobAd = "Our stores in Istanbul are busy. You visit the Istanbul stores.";
    expect(matchKeywords(jobAd, "Store manager, İstanbul").found).toContain("istanbul");
  });

  it("has no percentage when the ad contains nothing to compare", () => {
    expect(matchKeywords("Apply now.", "React").percent).toBeNull();
  });
});
