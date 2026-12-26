import { expect, it } from "vitest";
import { detectLanguages, looksEnglish, mentionsPolishLanguage } from "./languages";

it.each([
  "You speak Polish and French",
  "Fluent in Polish.",
  "Languages:\nEnglish\nPolish\nGerman",
  "• Polish (native)",
  "Polish – B2",
  "Polish Native",
  "Polish Fluent",
  "Polish & English",
  "Polish mother tongue",
  "Polish proficient",
  "languages: english, polish",
  "• Polish and German",
])("finds the Polish language in %j", (text) => {
  expect(mentionsPolishLanguage(text)).toBe(true);
});

it.each([
  "Polish your CV",
  "We value craft\nPolish designs before launch",
  "I polished the final design",
  "Please Polish the text",
  "• Polish, refine and ship UI",
  "• Polish and QA final builds",
  "• Polish native app screens",
  "I polish UI details",
])("does not find the Polish language in %j", (text) => {
  expect(mentionsPolishLanguage(text)).toBe(false);
});

it("detects the language of a text", () => {
  const swedish = "Vi söker en person som är bra på att skriva och som har erfarenhet av det för vårt team.";
  expect(detectLanguages(swedish)).toEqual({ main: "swedish", second: null });
  expect(detectLanguages("SKILLS: UI, API")).toEqual({ main: null, second: null });
});

it.each([
  ["Managed the office and led a team of 5", true],
  ["SKILLS: UI, API", false],
  ["Ich habe ein Team geleitet", false],
])("knows whether %j is English", (text, expected) => {
  expect(looksEnglish(text)).toBe(expected);
});
