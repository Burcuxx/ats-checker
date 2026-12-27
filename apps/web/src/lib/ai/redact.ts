/*
 * The scan has patterns for contact details too, but those are strict, so that the report never shows a wrong one.
 * Here a missed phone number is worse than a removed word, so these patterns are wide.
 */
const EMAIL = /[^\s@|<>()]+@[^\s@|<>()]+\.[a-z]{2,}/gi;

/** Endings that belong to a technology and not to a website: Node.js, ASP.NET. */
const NOT_A_SITE = String.raw`(?![\w.-]*\.(?:[jt]sx?|py|css)\b|(?:asp|ado|ml)\.net\b)`;
const DOMAIN = String.raw`\b${NOT_A_SITE}[a-z\d-]+(?:\.[a-z\d-]+)*\.`;
const LINKS = [
  /\b(?:https?:\/\/|www\.)\S+/gi,
  new RegExp(String.raw`${DOMAIN}[a-z]{2,}\/\S*`, "gi"),
  new RegExp(String.raw`${DOMAIN}(?:dev|me|page|app|site|website|online|tech|xyz|blog|github\.io)\b`, "gi"),
];

/** An address alone between separators, such as "Malta | adalane.com". Lower down, "Booking.com" is an employer. */
const LONE_DOMAIN = new RegExp(String.raw`(?<=^\s*|[|·•,;:\t]\s*)${DOMAIN}[a-z]{2,}(?=\s*(?:$|[|·•,;\t]))`, "gim");
const CONTACT_LINES = 10;

/** Eight or more digits with the usual separators. An amount of money is not one. */
const LONG_NUMBER = /(?<![\w.€$£])\+?\(?\d(?:[ \u00a0\t()./\u2010-\u2015-]{0,3}\d){7,}(?!\w)/g;
const DATE = String.raw`(?<!\d)(?:(?:19|20)\d\d(?:[./-]\d{1,2}){0,2}|(?:\d{1,2}[./-]){1,2}(?:19|20)\d\d|\d{1,2}\/\d\d)(?!\d)`;
const DATES = new RegExp(DATE, "g");
const DATE_RANGE = new RegExp(String.raw`^${DATE}\s*[\u2010-\u2015-]\s*${DATE}`);

const isDate = (number: string) => DATE_RANGE.test(number) || !/\d/.test(number.replace(DATES, ""));

/** Removes contact details before the CV leaves the browser. The AI does not need them. */
export function removeContactDetails(cv: string): string {
  let text = cv.replace(EMAIL, "");
  for (const link of LINKS) text = text.replace(link, "");
  const lines = text.split("\n");
  const top = lines.slice(0, CONTACT_LINES).join("\n").replace(LONE_DOMAIN, "");
  return [top, ...lines.slice(CONTACT_LINES)]
    .join("\n")
    .replace(LONG_NUMBER, (number) => (isDate(number) ? number : ""));
}
