import { fold } from "./text";

/** The names of each month in English and other common European languages. */
const MONTH_NAMES = [
  "january januar januari janvier janeiro enero gennaio",
  "february februar februari février fevereiro febrero febbraio",
  "march märz maart mars marts março marzo",
  "april avril abril aprile",
  "may mai mei maj maio mayo maggio",
  "june juni juin junho junio giugno",
  "july juli juillet julho julio luglio",
  "august augustus augusti août agosto",
  "september septembre setembro septiembre settembre",
  "october oktober octobre outubro octubre ottobre",
  "november novembre novembro noviembre",
  "december dezember desember décembre dezembro diciembre dicembre",
].map((names) => names.split(" ").map(withoutAccents));

const MONTH_AND_YEAR = "(?:(\\d{1,2})[./]|(\\p{L}{3,10})\\.?\\s+)?((?:19|20)\\d{2})";
const ONGOING = "present|current|now|today";
const DATE_RANGE = new RegExp(`${MONTH_AND_YEAR}\\s*(?:[–—-]|to)\\s*(?:${MONTH_AND_YEAR}|(${ONGOING}))`, "giu");

const MAX_JOB_MONTHS = 600;

/** "Février" and "Fevrier" should both work. */
function withoutAccents(text: string): string {
  return fold(text).normalize("NFD").replace(/\p{M}/gu, "");
}

/** Accepts full names and abbreviations of at least 3 letters: "September", "Sept", "Sep". */
function monthOf(name: string | undefined): number | null {
  if (!name) return null;
  const abbreviation = withoutAccents(name);
  const index = MONTH_NAMES.findIndex((names) => names.some((month) => month.startsWith(abbreviation)));
  return index === -1 ? null : index + 1;
}

/** Turns a date into a single number: year * 12 + month. */
const monthIndex = (year: string, month: number) => Number(year) * 12 + month - 1;

/** Total years of experience, counting overlapping jobs once. Null when there are no date ranges. */
export function experienceYears(lines: string[], now: Date): number | null {
  const currentMonth = now.getFullYear() * 12 + now.getMonth();
  const jobs: { start: number; end: number }[] = [];

  for (const match of lines.join("\n").matchAll(DATE_RANGE)) {
    const [, startDigits, startName, startYear, endDigits, endName, endYear, ongoing] = match;
    const start = monthIndex(startYear, startDigits ? Number(startDigits) : (monthOf(startName) ?? 1));
    const writtenEnd = ongoing
      ? currentMonth
      : monthIndex(endYear, endDigits ? Number(endDigits) : (monthOf(endName) ?? 12));
    const end = Math.min(writtenEnd, currentMonth); // "2023 - 2026" counts until today, not until December

    if (end >= start && end - start < MAX_JOB_MONTHS) jobs.push({ start, end });
  }
  if (!jobs.length) return null;

  jobs.sort((a, b) => a.start - b.start);
  let months = 0;
  let coveredUntil = -Infinity;
  for (const { start, end } of jobs) {
    if (end <= coveredUntil) continue;
    months += end - Math.max(start, coveredUntil + 1) + 1;
    coveredUntil = end;
  }
  return Math.round((months / 12) * 10) / 10;
}
