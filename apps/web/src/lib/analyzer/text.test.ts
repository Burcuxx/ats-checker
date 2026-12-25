import { expect, it } from "vitest";
import { detectTextLanguage } from "./text";

it.each([
  ["SKILLS: UI, API, CI/CD, IT", "en"],
  ["SKILLS: UI, API, CI/CD, IT\nBuilt a UI for the API", "en"],
  ["Ekip yönettim ve satışları artırdım", "tr"],
  ["Managed the Şişli office for İstanbul and led a team of 5", "en"],
])("detects the language of %j", (text, language) => {
  expect(detectTextLanguage(text)).toBe(language);
});
