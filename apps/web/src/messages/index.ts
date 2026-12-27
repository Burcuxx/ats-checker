import { WITH_SERVER } from "@/lib/features";

/** Every text of the site, except the report, the AI tools and the privacy policy. */
export const messages = {
  brand: "ATS Checker",
  meta: {
    title: "Free ATS CV Checker & Resume Scanner | Check Your CV Online",
    description:
      "Free ATS CV checker and resume scanner. Upload your CV to get an ATS score, a prioritised list of fixes, weak bullets to rewrite and keyword matching against the job ad. The scan runs in your browser; your file is never uploaded.",
  },
  header: {
    nav: "Main",
    coverLetter: "Cover letter",
    blog: "Blog",
    privacy: "Your file is never uploaded",
    theme: "Theme",
    themes: { system: "System", light: "Light", dark: "Dark" },
  },
  notFound: {
    title: "Page not found",
    description: "This address doesn't exist, or the page has moved.",
    openChecker: "Open the CV checker",
  },
  hero: {
    eyebrow: "Free · No sign-up · Your file is never uploaded",
    titleStart: "Will your CV",
    titleHighlight: "pass the ATS?",
    description:
      "Drop in your CV and, if you like, the job ad. In a few seconds you'll see how hiring software reads it, where it trips up and which keywords you're missing.",
  },
  scanSummary: { cv: "CV", pastedCv: "Pasted text", jobAd: "Job ad", change: "Change" },
  form: {
    cvLabel: "Your CV",
    sourceLabel: "How to add your CV",
    uploadFile: "Upload file",
    pasteText: "Paste text",
    dropTitle: "Drag a file here or browse",
    dropHint: "PDF, DOCX or TXT",
    changeFile: "Change",
    cvPlaceholder: "Paste your CV text here...",
    jobAdLabel: "Job description",
    optional: "optional",
    jobAdPlaceholder: "Paste the job ad here...",
    jobAdHint: "Add a job ad to also get skill matching and a requirements check.",
    submit: "Scan my CV",
    submitting: "Scanning",
    cvMissingHint: "Add your CV first.",
    jobAdMissingHint: "Add the job ad too.",
    submitHint: "Takes a few seconds.",
    errors: {
      unsupportedType: "This file type is not supported. Use PDF, DOCX or TXT (save .doc files as .docx).",
      readerUnavailable: "The file reader could not be loaded. Check your connection and try again.",
      unreadable: "This file could not be read. Save it again as PDF or DOCX, or paste the text instead.",
      unexpected: "Something went wrong during the scan. Try again, or paste the text instead.",
    },
  },
  atsSteps: {
    title: "How an ATS reads your CV",
    description: "Software goes through your CV before a person does. Something can go wrong at every step.",
    steps: {
      parsing: {
        title: "Parsing",
        text: "The file is turned into plain text. Text in scans, tables and two-column layouts can get scrambled or lost.",
      },
      sorting: {
        title: "Sorting",
        text: "The text is split into fields such as experience, education and skills, guided by your section headings.",
      },
      searching: {
        title: "Searching",
        text: "Recruiters filter candidates using keywords from the ad. If a skill isn't spelled out, you may not show up.",
      },
      reading: {
        title: "Reading",
        text: "Finally, a person reads your CV. Clear, measurable results are what catch their eye.",
      },
    },
  },
  faq: {
    title: "FAQ",
    items: {
      cost: {
        question: "Does it cost anything?",
        answer: "No, it's free. You don't need to sign up or enter any payment details.",
      },
      privacy: {
        question: "Where does my CV go?",
        answer:
          "The scan happens on your own device: your browser reads and checks the file, which is never uploaded. The same goes for the job ad." +
          (WITH_SERVER
            ? " Only if you use the AI suggestions or the cover letter do we send the text to our AI provider, and we ask you first. We don't keep a copy."
            : " We don't keep a copy."),
      },
      ats: {
        question: "What exactly is an ATS?",
        answer:
          "An Applicant Tracking System is software that companies use to collect applications, extract information from CVs and search for candidates. Workday, Greenhouse and Lever are common examples.",
      },
      score: {
        question: "What does the score mean?",
        answer:
          "It shows how easily hiring software can read your CV and how strong its content is. Checks such as readability, layout, sections and contact details count according to their importance. If you add a job ad, keyword match makes up 30% of the score. Every tool uses its own criteria, so scores differ from one to another.",
      },
      fileType: {
        question: "PDF or Word: which is safer?",
        answer:
          "Both work with most ATS. What matters is that a PDF contains real text (not a scan) and that the layout is simple and single-column.",
      },
      cookies: {
        question: "Do you use cookies?",
        answer:
          "Only if you accept them. Google Analytics then counts visits and scans, but never receives your CV or the job ad. You can change your choice any time with \"Cookie settings\" at the bottom of the page.",
      },
    },
  },
  footer: {
    disclaimer: "Results are guidance only; every ATS works differently.",
    privacy: "Privacy policy",
    opensInNewTab: "opens in a new tab",
    cookieSettings: "Cookie settings",
  },
  cookies: {
    title: "Can we count your visit?",
    description:
      "With your consent, Google Analytics uses cookies to show us how the site is used. Your CV and the job ad are never sent to Google.",
    reject: "Reject",
    accept: "Accept",
  },
};

export type Messages = typeof messages;
