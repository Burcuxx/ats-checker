import { findEmails, findLinkedin, findPhones, type TextRange } from "./contact";
import { headingOf } from "./sections";
import { wholeWordPattern } from "./text";
import type { TextLine, TextPart } from "./types";

type Findings = {
  /** Positions of the lines that belong to a bullet with issues. */
  weakLines: number[];
  /** Forms of the found keywords, folded. */
  keywordForms: string[];
};

type MarkedRange = TextRange & { mark: TextPart["mark"] };

/** Cuts a line at the marked ranges. Where two overlap, the one that starts first wins, then the longer one. */
function toParts(line: string, ranges: MarkedRange[]): TextPart[] {
  const parts: TextPart[] = [];
  let position = 0;
  for (const { start, end, mark } of ranges.toSorted((a, b) => a.start - b.start || b.end - a.end)) {
    if (start < position) continue;
    if (start > position) parts.push({ text: line.slice(position, start), mark: null });
    parts.push({ text: line.slice(start, end), mark });
    position = end;
  }
  if (position < line.length) parts.push({ text: line.slice(position), mark: null });
  return parts;
}

/** Marks the headings, weak bullets, contact details and keywords in the text of a CV. */
export function annotateLines(text: string, { weakLines, keywordForms }: Findings): TextLine[] {
  const weak = new Set(weakLines);
  const keywords = keywordForms.length ? wholeWordPattern(keywordForms) : null;
  const lines: TextLine[] = [];
  let afterGap = false;

  text.split("\n").forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      afterGap = lines.length > 0;
      return;
    }

    const contacts = [findEmails, findPhones, findLinkedin].flatMap((find) => find(line));
    const matches = keywords ? [...line.matchAll(keywords)] : [];
    const parts = toParts(line, [
      ...contacts.map((range) => ({ ...range, mark: "contact" as const })),
      ...matches.map(({ index: start, 0: match }) => ({ start, end: start + match.length, mark: "keyword" as const })),
    ]);
    const kind = headingOf(line) ? "heading" : weak.has(index) ? "weakBullet" : "text";
    lines.push({ kind, afterGap, parts });
    afterGap = false;
  });
  return lines;
}
