import { fold, foldAll } from "./text";
import type { SectionId } from "./types";

type HeadingId = SectionId | "other";

const HEADINGS: { id: HeadingId; keys: string[] }[] = [
  {
    id: "summary",
    keys: ["özet", "profil", "hakkımda", "summary", "profile", "objective", "about me", "kariyer hedefi", "about"],
  },
  {
    id: "experience",
    keys: [
      "deneyim", "iş deneyimi", "tecrübe", "experience", "work experience", "employment",
      "professional experience", "work history",
    ],
  },
  { id: "education", keys: ["eğitim", "education", "öğrenim"] },
  {
    id: "skills",
    keys: [
      "yetenek", "beceri", "skills", "yetkinlik", "teknik beceriler", "competencies", "expertise", "uzmanlık",
      "tech stack", "technologies", "teknolojiler",
    ],
  },
  {
    id: "other",
    keys: [
      "proje", "project", "sertifika", "certific", "diller", "languages", "referans", "reference", "hobi",
      "interests", "gönüllü", "volunteer", "ödül", "award", "kurs", "course", "yayın", "publication",
    ],
  },
];

/** A line with one of these is a job title ("Project Manager"), even if it starts like a heading. */
const JOB_TITLE_WORDS = new Set(
  foldAll([
    "manager", "consultant", "designer", "developer", "engineer", "lead", "leader", "director", "coordinator",
    "specialist", "analyst", "assistant", "officer", "teacher", "trainer", "coach", "intern", "owner", "architect",
    "administrator", "representative", "executive", "supervisor", "advisor", "adviser", "researcher", "editor",
    "writer", "planner", "instructor", "tutor", "counselor", "counsellor",
    "accountant", "associate", "scientist", "technician", "translator", "agent", "clerk", "secretary", "lecturer",
    "yönetici", "yöneticisi", "müdür", "müdürü", "uzman", "uzmanı", "mühendis", "mühendisi", "danışman",
    "danışmanı", "koordinatör", "koordinatörü", "sorumlusu", "asistan", "asistanı", "öğretmen", "öğretmeni",
    "eğitmen", "eğitmeni", "stajyer", "stajyeri", "lider", "lideri", "geliştirici", "geliştiricisi", "analist",
    "analisti", "tasarımcı", "tasarımcısı", "direktör", "direktörü", "editör", "editörü", "mimar", "mimarı", "teknisyen", "teknisyeni", "muhasebeci",
  ]),
);

const HEADING_PATTERNS = HEADINGS.map(({ id, keys }) => ({
  id,
  patterns: foldAll(keys).map((key) => new RegExp(`(^|\\s|&|/)${key}`)),
}));

const sectionOf = (foldedText: string) =>
  HEADING_PATTERNS.find(({ patterns }) => patterns.some((pattern) => pattern.test(foldedText)))?.id ?? null;

/** "Project Manager" is a job title, but "Developer Experience" ends like a heading and is one. */
function isJobTitle(foldedText: string): boolean {
  const words = foldedText.split(/[^\p{L}]+/u).filter(Boolean);
  return words.some((word) => JOB_TITLE_WORDS.has(word)) && sectionOf(words.at(-1) ?? "") === null;
}

/**
 * Returns the section a line introduces, or null if the line is not a heading.
 * Headings are short, have no digits, do not end with a period, and are all caps or at most 3 words.
 */
export function headingOf(line: string): HeadingId | null {
  const text = fold(line).replace(/[:\s]+$/, "");
  const wordCount = text.split(/\s+/).length;
  const isAllCaps = line === line.toLocaleUpperCase("tr") && /\p{L}/u.test(line);

  const looksLikeHeading =
    text.length < 40 && wordCount <= 4 && !/\d/.test(text) && !/[.,;]$/.test(text) && (isAllCaps || wordCount <= 3);
  return looksLikeHeading && !isJobTitle(text) ? sectionOf(text) : null;
}

/** A line of the CV without surrounding spaces; `index` is its position in the original text. */
export type CvLine = { text: string; index: number };

export type CvSections = {
  /** Lines before the first heading. */
  top: CvLine[];
  /** Every line except headings. */
  all: CvLine[];
  /** Only the sections whose heading appears in the CV. */
  byHeading: Partial<Record<HeadingId, CvLine[]>>;
};

export function splitSections(text: string): CvSections {
  const sections: CvSections = { top: [], all: [], byHeading: {} };
  let current = sections.top;

  text.split("\n").forEach((rawLine, index) => {
    const line = { text: rawLine.trim(), index };
    if (!line.text) return;

    const heading = headingOf(line.text);
    if (heading) {
      current = sections.byHeading[heading] ??= [];
      return;
    }
    current.push(line);
    sections.all.push(line);
  });
  return sections;
}
