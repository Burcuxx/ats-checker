import { expect, it } from "vitest";
import { analyzeCv } from "./analyze";

const list = (item: string) => Array.from({ length: 20 }, () => item).join("\n");

it.each([
  ["an English CV without full sentences", `EXPERIENCE\nDeveloper, Acme\n${list("- Built React apps")}`, true],
  ["an English CV with French names", `Skills\n${list("- React, CSS")}\nSociété de la Poste, Crédit du Nord et de la Seine`, true],
  ["a German CV without full sentences", `ERFAHRUNG\nEntwickler, Acme\n${list("- Webseite entwickelt")}`, false],
  ["a German CV", "Ich habe ein Team geleitet und mit den Kunden für die Planung gearbeitet. Ich war für das Budget zuständig.", false],
  ["a file without text", "", true],
])("knows the language of %s", (_, text, isEnglish) => {
  expect(analyzeCv({ text, file: null }).isEnglish).toBe(isEnglish);
});
