import { expect, it } from "vitest";
import { contentChecks } from "./checks";

it.each([
  ["200 kullanıcı", 1],
  ["200 kullanıcıya hizmet", 1],
  ["500 € saved", 1],
  ["£500 saved", 1],
  ["£20k budget", 1],
  ["35% faster, 3 million users", 2],
  ["$2.5M, €1.2 million, ₺3,5 milyon and £1.5m", 4],
  ["3 kişilik ekip", 1],
  ["3 kişisel proje", 0],
  ["20 meetings, 5 kilometres", 0],
])("counts the results in %j", (text, count) => {
  expect(contentChecks(text, [])).toContainEqual(expect.objectContaining({ id: "metrics", params: { count } }));
});
