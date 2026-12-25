/** Where something was found in a text. */
export type TextRange = { start: number; end: number };

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
const LINKEDIN = /(?:https?:\/\/)?(?:[\w-]+\.)?linkedin\.com\/in\/[^\s|,;()]*/gi;
/** Allows any space except a line break; numbers copied from Word often contain non-breaking spaces. */
const PHONE = /\+?\d(?:[\d().-]|[^\S\r\n]){8,}\d/g;
const MIN_PHONE_DIGITS = 7;

/** Dates have enough digits to look like a phone number: "06.2019 - 02.2021", "2015 - 2019 (3.45/4.00)". */
const DATE = String.raw`(?:\d{1,2}[.-]){0,2}(?:19|20)\d{2}(?:[.-]\d{1,2}){0,2}(?!\d)`;
const LEADING_DATES = new RegExp(String.raw`^${DATE}(?:[\s().-]+${DATE})*`);

const isPhone = (match: string) =>
  match.replace(LEADING_DATES, "").replace(/\D/g, "").length >= MIN_PHONE_DIGITS;

const rangesOf = (text: string, pattern: RegExp): TextRange[] =>
  [...text.matchAll(pattern)].map(({ index, 0: match }) => ({ start: index, end: index + match.length }));

export const findEmails = (text: string) => rangesOf(text, EMAIL);

export const findLinkedin = (text: string) => rangesOf(text, LINKEDIN);

export const findPhones = (text: string) =>
  rangesOf(text, PHONE).filter(({ start, end }) => isPhone(text.slice(start, end)));
