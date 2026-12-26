import type { DegreeLevel, LanguageKey, SectionId } from "@/lib/analyzer";
import { formatDate, formatDecimal, formatFileSize, formatPercent, reportFileName, shortList } from "./format";
import type { ReportMessages } from "./types";

const SECTIONS: Record<SectionId, string> = {
  summary: "Summary",
  experience: "Experience",
  education: "Education",
  skills: "Skills",
};

const CONTACT = { email: "email", phone: "phone" };

const DEGREES: Record<DegreeLevel, string> = { 0.5: "Associate degree", 1: "Bachelor's degree", 2: "Master's degree", 3: "PhD" };

const LANGUAGES: Record<LanguageKey, string> = {
  english: "English",
  german: "German",
  french: "French",
  spanish: "Spanish",
  arabic: "Arabic",
  russian: "Russian",
  italian: "Italian",
  turkish: "Turkish",
  swedish: "Swedish",
  norwegian: "Norwegian",
  danish: "Danish",
  finnish: "Finnish",
  dutch: "Dutch",
  portuguese: "Portuguese",
  polish: "Polish",
  czech: "Czech",
  hungarian: "Hungarian",
  romanian: "Romanian",
  greek: "Greek",
  bulgarian: "Bulgarian",
  ukrainian: "Ukrainian",
  japanese: "Japanese",
  chinese: "Chinese",
  korean: "Korean",
  hindi: "Hindi",
  hebrew: "Hebrew",
  persian: "Persian",
  azerbaijani: "Azerbaijani",
  kurdish: "Kurdish",
};

const MISSING_REQUIREMENT =
  "The ad asks for this but it wasn't found in your CV. If you meet it, state it clearly; ATS filters and recruiters often screen on it.";

const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

const experienceShown = (found: number) =>
  `Your CV dates show about ${formatDecimal(found)} ${found === 1 ? "year" : "years"}.`;

const adLanguageMissing = (language: string) =>
  `Because the ad is written in ${language}, the company most likely expects you to speak it, but ${language} wasn't found in your CV. If you speak it, add it to your Languages section with your level.`;

export const reportMessages: ReportMessages = {
  title: "ATS report",
  subtitle: "Add a job ad to see how well you fit a specific role.",
  titleWithJobAd: "Match report",
  subtitleWithJobAd: "How readable your CV is for hiring software, and how closely it fits this job.",

  scannedOn: (date) => `Scanned on ${formatDate(date)}`,

  notEnglish:
    "This CV doesn't seem to be in English. The checks are made for English CVs, so the score and the suggestions may be wrong. Try an English version of your CV.",

  scoreLabel: "ATS score",
  levels: { ok: "ATS friendly", warn: "Needs work", bad: "At risk" },
  levelsWithJobAd: { ok: "Great fit", warn: "Partial fit", bad: "Low fit" },
  verdicts: {
    ok: "Your CV should pass ATS easily",
    warn: "A few fixes will make it much stronger",
    bad: "Your CV may get stuck in ATS",
  },
  verdictsWithJobAd: {
    ok: "Your CV is in good shape for this job",
    warn: "Your CV could be stronger for this job",
    bad: "Your CV has little overlap with this job",
  },
  words: (count) => plural(count, "word"),
  pages: (count) => plural(count, "page"),
  pastedText: "pasted text",
  subscores: {
    format: "Format & readability",
    structure: "Structure & sections",
    content: "Content quality",
    keywords: "Job ad keywords",
  },

  tabs: {
    label: "Report sections",
    plan: { long: "Action plan", short: "Plan" },
    planCount: (count) => plural(count, "suggestion"),
    jobMatch: { long: "Job match", short: "Job" },
    jobMatchCount: (count) => `${count} missing`,
    bullets: { long: "Bullets", short: "Bullets" },
    bulletsCount: (count) => `${count} to strengthen`,
    atsView: { long: "ATS view", short: "ATS" },
  },

  actionPlan: {
    title: "Your action plan",
    subtitle: "Biggest wins first. Work through them one at a time.",
    nothingToFix: "Nothing to fix. Great job!",
    priorities: { critical: "Critical", worthFixing: "Worth fixing", suggested: "Suggested" },
    passedChecks: (count) => `Passed checks (${count})`,
    showAllSkills: "See all skills",
    showBullets: "See the bullets",
  },

  checks: {
    readable: ({ status, params }) => {
      if (status === "pass") {
        return { title: "Text is readable", detail: `${plural(params.wordCount, "word")} extracted successfully.` };
      }
      if (params.isPasted) {
        return {
          title: "Text is too short",
          detail: `Only ${plural(params.wordCount, "word")} found. Paste the full text of your CV.`,
        };
      }
      return {
        title: "Text can't be read",
        detail:
          "Almost no text came out of the file. It may be a scanned image. Export it from Word or Google Docs as a text-based PDF.",
      };
    },
    columns: ({ status, params: { twoColumns, wideGapPercent } }) => {
      if (status === "pass") return { title: "Single-column layout", detail: "The text flow looks ATS-friendly." };
      if (status === "warn") {
        return {
          title: "Side-by-side text",
          detail: `${wideGapPercent}% of lines have text side by side (e.g. right-aligned dates). Avoid two-column designs.`,
        };
      }
      return {
        title: "Multi-column layout",
        detail: twoColumns
          ? "Your CV has two columns. Many ATS read lines left to right and mix the columns together, so your bullets can merge with text from other sections. Switch to a single-column layout."
          : `${wideGapPercent}% of lines have side-by-side blocks. ATS may mix up columns; use a single-column layout.`,
      };
    },
    tables: ({ status, params }) => ({
      title: "Tables",
      detail:
        status === "pass"
          ? "No tables used."
          : `${plural(params.count, "table")} found. ATS often misread table content; convert to plain text.`,
    }),
    images: ({ status, params }) => ({
      title: "Images & icons",
      detail:
        status === "pass"
          ? "No images."
          : `${plural(params.count, "image")} found (photo, icons, charts). ATS can't read them; keep key info as text.`,
    }),
    chars: ({ status, params }) => ({
      title: "Special characters",
      detail:
        status === "pass"
          ? "No problematic characters."
          : `${params.count} emoji, icons or unreadable characters found. Use standard bullets (•, -).`,
    }),
    format: ({ status, params }) => ({
      title: "File format",
      detail:
        status === "pass" ? `.${params.extension} is supported by most ATS.` : "Prefer .pdf or .docx for applications.",
    }),
    filename: ({ status, params }) => ({
      title: "File name",
      detail:
        status === "pass"
          ? `"${params.name}" looks clear.`
          : `Use a name like "First_Last_CV.pdf" instead of "${params.name}".`,
    }),
    filesize: ({ status, params }) => ({
      title: "File size",
      detail:
        status === "pass"
          ? `${formatFileSize(params.megabytes)}, fine.`
          : `${formatFileSize(params.megabytes)}. Some systems reject files over 2 MB; remove or compress images.`,
    }),
    contact: ({ status, params }) => ({
      title: "Contact details",
      detail:
        status === "pass"
          ? `Email and phone found${params.hasLinkedin ? ", plus LinkedIn" : ""}.`
          : `Not found: ${params.missing.map((id) => CONTACT[id]).join(", ")}. Put these in the body of the page as plain text, not in a header/footer.`,
    }),
    linkedin: () => ({ title: "LinkedIn profile", detail: "Consider adding your linkedin.com/in/... link." }),
    sections: ({ status, params }) => ({
      title: "Standard section headings",
      detail:
        status === "pass"
          ? `Found: ${params.found.map((id) => SECTIONS[id]).join(", ")}.`
          : `Missing or unrecognised: ${params.missing.map((id) => SECTIONS[id]).join(", ")}. ATS look for standard headings like "Experience", "Education", "Skills".`,
    }),
    length: ({ status, params: { wordCount, tooShort } }) => {
      const words = plural(wordCount, "word");
      if (status === "pass") return { title: "CV length", detail: `${words}, within the ideal range.` };
      return {
        title: "CV length",
        detail: tooShort
          ? `${words}, too short. Describe your experience in more detail (400–900 words is ideal).`
          : `${words}, long. Focus on the last 10 years and relevant roles.`,
      };
    },
    pages: ({ params }) => ({
      title: "Page count",
      detail: `${plural(params.count, "page")}. 1–2 pages is recommended for most roles.`,
    }),
    dates: ({ status, params }) => ({
      title: "Dates",
      detail:
        status === "pass"
          ? `${plural(params.count, "date")} found.`
          : 'Few or no dates found for experience and education. Use a consistent format like "03/2021 – 05/2024".',
    }),
    metrics: ({ status, params }) => ({
      title: "Measurable achievements",
      detail:
        status === "pass"
          ? `${plural(params.count, "quantified achievement")} found.`
          : 'Back up achievements with numbers (e.g. "increased sales by 20%").',
    }),
    verbs: ({ status, params }) => ({
      title: "Action verbs",
      detail:
        status === "pass"
          ? `Strong verbs used: ${params.examples.join(", ")}.`
          : "Start bullets with action verbs like led, built, increased.",
    }),
    bulletNumbers: ({ status, params: { total, withoutNumber } }) =>
      status === "pass"
        ? {
            title: "Numbers in your bullets",
            detail: `${total - withoutNumber} of ${total} bullets show a measurable result.`,
          }
        : {
            title: "Add numbers to your bullets",
            detail: `${withoutNumber} of ${total} bullets ${withoutNumber === 1 ? "has" : "have"} no number. Recruiters look for measurable results: add a percentage, amount, time or headcount.`,
          },
    bulletVerbs: ({ status, params: { total, withoutAction } }) =>
      status === "pass"
        ? { title: "Action-led bullets", detail: `${total - withoutAction} of ${total} bullets are action-led.` }
        : {
            title: "Start bullets with what you did",
            detail: `${withoutAction} of ${total} bullets ${withoutAction === 1 ? "uses" : "use"} weak phrasing like "responsible for / helped with", or no action at all.`,
          },
    jobAd: () => ({
      title: "Paste the job description",
      detail:
        "Without the ad there's nothing to match skills and requirements against. Paste the job you're applying for to see which terms are missing.",
    }),
  },

  missingKeywords: ({ found, missing }) => ({
    title: "Add the skills from the ad",
    detail: `${missing.length} of ${plural(found.length + missing.length, "skill")} in the ad ${missing.length === 1 ? "isn't" : "aren't"} in your CV: ${shortList(missing)}. Add the ones you have.`,
  }),
  missingRequirements: {
    years: ({ needed, found }) => ({
      title: `Missing: at least ${plural(needed, "year")} of experience`,
      detail: experienceShown(found),
    }),
    degree: ({ needed }) => ({ title: `Missing: ${DEGREES[needed]}`, detail: MISSING_REQUIREMENT }),
    language: ({ language }) => ({ title: `Missing: ${LANGUAGES[language]}`, detail: MISSING_REQUIREMENT }),
    license: () => ({ title: "Missing: driving licence", detail: MISSING_REQUIREMENT }),
    adLanguage: ({ adLanguage }) => {
      const language = LANGUAGES[adLanguage];
      return {
        title: `Ad is in ${language}, but ${language} isn't in your CV`,
        detail: adLanguageMissing(language),
      };
    },
  },

  jobMatch: {
    title: "Job match",
    noJobAd: "Paste a job ad above to compare skills and requirements.",
    percent: (value) => formatPercent(value),
    keywordsTitle: "Keyword match",
    keywordsHint: "How many of the recognised skills in the ad also appear in your CV.",
    noKeywords: "No skills to compare were found in this ad, so your score is based on your CV alone. Try pasting the full ad text.",
    missing: "Missing",
    noMissing: "No missing skills.",
    found: "Found",
    noFound: "No matching skills.",
    otherTitle: "Other terms in the ad",
    otherHint:
      "Not scored. If one is a skill you have, add it to your CV. Ticked terms are already there.",
    inYourCv: "in your CV",
    otherLanguage: "The ad and your CV are in different languages, so non-technical matches may be missed.",
    requirementsTitle: "Job requirements",
    noRequirements: "No clear requirements (years of experience, degree, language, licence) found in the ad.",
    statuses: { ok: "Met", miss: "Missing", unknown: "Unclear", warn: "Check" },
    requirements: {
      years: ({ needed, found }) => ({
        title: `At least ${plural(needed, "year")} of experience`,
        detail:
          found === null
            ? "Couldn't work out your experience from the CV. Write dates like \"03/2021 – 05/2024\"."
            : experienceShown(found),
      }),
      degree: ({ status, needed }) => ({
        title: DEGREES[needed],
        detail:
          status === "ok"
            ? "A degree at this level was found in your CV."
            : "No degree at this level was found in your CV.",
      }),
      language: ({ status, language }) => ({
        title: `${LANGUAGES[language]} language skills`,
        detail:
          status === "ok"
            ? "Mentioned in your CV."
            : `Not found in your CV. If you speak it, add it with your level (e.g. ${LANGUAGES[language]} – B2).`,
      }),
      license: ({ status }) => ({
        title: "Driving licence",
        detail: status === "ok" ? "Mentioned in your CV." : "Not found in your CV. If you have one, add it.",
      }),
      adLanguage: ({ status, adLanguage, cvLanguage }) => {
        const language = LANGUAGES[adLanguage];
        return {
          title: `The ad is in ${language}, your CV is in ${LANGUAGES[cvLanguage]}`,
          detail:
            status === "warn"
              ? `You list ${language} in your CV. The company may still expect a CV in ${language}, which is common at local employers.`
              : adLanguageMissing(language),
        };
      },
      adPartLanguage: ({ adLanguage }) => ({
        title: `Part of the ad is in ${LANGUAGES[adLanguage]}`,
        detail: `Knowing ${LANGUAGES[adLanguage]} may be an advantage; add it to your CV if you speak it.`,
      }),
    },
  },

  bullets: {
    title: "Your experience bullets",
    summary: (total, weak) => `${plural(total, "bullet")} reviewed${weak ? `, ${weak} could be stronger` : ""}.`,
    noBullets:
      'No bullets found under an "Experience" heading. Check that the section has a standard heading, and write what you did as bullet points (•, -).',
    allGood: "The reviewed bullets look good: they have numbers, say what you did and are the right length.",
    tipsTitle: "How to strengthen them",
    listTitle: "Bullets to strengthen",
    issues: {
      noNumber: { name: "No number", tip: "Quantify the result: add a percentage, amount, headcount or time saved." },
      weak: {
        name: "Weak phrasing",
        tip: 'Replace "responsible for / helped with" with what you did and what came of it.',
      },
      noVerb: {
        name: "Unclear action",
        tip: 'Start with the action verb: "Led…", not "Successfully led…".',
      },
      long: { name: "Too long", tip: "Focus on one achievement and cut it to 1–2 lines." },
      short: { name: "Too short", tip: "Add what you did, how you did it and the outcome." },
    },
  },

  atsView: {
    title: "ATS view",
    subtitle:
      "The plain text read from your file, with what we found marked. If something looks jumbled here, an ATS may see it jumbled too.",
    noText:
      "No text could be read. Your CV may be a scanned image; export it from Word or Google Docs as a text-based PDF.",
    textLabel: "Text read from your CV",
    legend: {
      heading: "Section heading",
      weakBullet: "Bullet to strengthen",
      keyword: "Keyword from the ad",
      contact: "Contact detail",
    },
  },

  save: {
    title: "Keep your report",
    hint: "The report is gone once you close this page. In the print window, choose to save it as a PDF, then compare it with a new report after improving your CV.",
    button: "Save as PDF",
    fileName: (date, cvName) => reportFileName("ATS report", formatDate(date), cvName),
  },
};
