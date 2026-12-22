/** The parts of a pdf.js text item that the layout needs. */
export type PdfTextItem = { str: string; width: number; transform: number[] };

type Piece = { start: number; end: number; height: number; text: string };
type Block = { start: number; end: number };

const MIN_COLUMN_LINES = 5;

/** Groups text into visual lines, top to bottom, with the pieces of each line left to right. */
function groupIntoLines(items: PdfTextItem[]): Piece[][] {
  const lines = new Map<number, Piece[]>();
  for (const { str, width, transform } of items) {
    if (!str.trim()) continue;
    const [, , , height, x, y] = transform;
    const lineY = Math.round(y / 3) * 3; // tolerate small baseline differences
    const piece = { start: x, end: x + (width || 0), height: Math.abs(height) || 10, text: str };
    lines.set(lineY, [...(lines.get(lineY) ?? []), piece]);
  }
  return [...lines].sort(([a], [b]) => b - a).map(([, pieces]) => pieces.sort((a, b) => a.start - b.start));
}

/** The distance between each piece and the one before it. */
const gapBefore = (line: Piece[], index: number) => line[index].start - line[index - 1].end;

function joinLine(line: Piece[]): string {
  return line
    .map((piece, index) => (index > 0 && gapBefore(line, index) > piece.height * 0.2 ? " " : "") + piece.text)
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

const hasWideGap = (line: Piece[], pageWidth: number) =>
  line.some((_, index) => index > 0 && gapBefore(line, index) > pageWidth * 0.12);

/** Splits a line wherever the gap is clearly larger than a space between words. */
function splitIntoBlocks(line: Piece[]): Block[] {
  const blocks: Block[] = [];
  line.forEach((piece, index) => {
    const current = blocks.at(-1);
    if (!current || gapBefore(line, index) > piece.height * 0.8) blocks.push({ start: piece.start, end: piece.end });
    else current.end = Math.max(current.end, piece.end);
  });
  return blocks;
}

/**
 * Finds where the right column starts, or null for a single-column page.
 * A page has two columns when many blocks start at the same x near the middle and almost none cross that line.
 */
function findColumnStart(lines: Piece[][], pageWidth: number): number | null {
  const blocks = lines.flatMap(splitIntoBlocks);
  const startCounts = new Map<number, number>();
  for (const { start } of blocks) {
    if (start <= pageWidth * 0.25 || start >= pageWidth * 0.75) continue;
    const bucket = Math.round(start / 6) * 6;
    startCounts.set(bucket, (startCounts.get(bucket) ?? 0) + 1);
  }

  const [mostCommon] = [...startCounts].sort((a, b) => b[1] - a[1]);
  if (!mostCommon || mostCommon[1] < MIN_COLUMN_LINES) return null;

  const columnStart = mostCommon[0] - 4;
  const crossing = blocks.filter(({ start, end }) => start < columnStart - 4 && end > columnStart + 8).length;
  const onTheLeft = blocks.filter(({ end }) => end <= columnStart + 8).length;
  const isColumn = onTheLeft >= MIN_COLUMN_LINES && crossing <= Math.max(2, blocks.length * 0.05);
  return isColumn ? columnStart : null;
}

/** Rebuilds the reading order of a page: the whole left column first, then the right one. */
export function layoutPage(items: PdfTextItem[], pageWidth: number) {
  const lines = groupIntoLines(items);
  const columnStart = findColumnStart(lines, pageWidth);
  const textOf = (part: Piece[][]) => part.filter((line) => line.length).map(joinLine).join("\n");

  const text =
    columnStart === null
      ? textOf(lines)
      : [
          textOf(lines.map((line) => line.filter(({ start }) => start < columnStart))),
          textOf(lines.map((line) => line.filter(({ start }) => start >= columnStart))),
        ].join("\n\n");

  return {
    text,
    twoColumns: columnStart !== null,
    lineCount: lines.length,
    wideGapLineCount: lines.filter((line) => hasWideGap(line, pageWidth)).length,
  };
}
