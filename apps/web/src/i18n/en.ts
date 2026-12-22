export const en = {
  brand: "ATS Checker",
  meta: {
    title: "Free ATS CV Checker & Resume Scanner | Check Your CV Online",
    description:
      "Free ATS CV checker and resume scanner. Upload your CV to get an ATS score, a prioritised list of fixes, weak bullets to rewrite and keyword matching against the job ad. Runs in your browser; your file is never uploaded.",
  },
  header: {
    privacy: "Your file never leaves your device",
    preferences: "Preferences",
    theme: "Theme",
    themes: { system: "System", light: "Light", dark: "Dark" },
    language: "Language",
    languageWarning: "Switching language clears the CV and text you added.",
  },
  hero: {
    eyebrow: "Free · No sign-up · Your file never leaves your device",
    titleStart: "Will your CV",
    titleHighlight: "pass the ATS?",
    description:
      "Drop in your CV and, if you like, the job ad. In a few seconds you'll see how hiring software reads it, where it trips up and which keywords you're missing.",
  },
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
    submitHint: "Takes a few seconds.",
    errors: {
      unsupportedType: "This file type is not supported. Use PDF, DOCX or TXT (save .doc files as .docx).",
      readerUnavailable: "The file reader could not be loaded. Check your connection and try again.",
      unreadable: "This file could not be read. Save it again as PDF or DOCX, or paste the text instead.",
      unexpected: "Something went wrong during the scan. Try again, or paste the text instead.",
    },
  },
};

export type Messages = typeof en;
