import type { AiErrorCode } from "@/lib/ai/api";
import { plural } from "./report/format";

/** Texts of the AI tools: CV tailor and the cover letter. */
export const aiMessages = {
  consent: {
    title: "Before we send anything",
    text: "To write for you, we send the text of your CV and the job ad to our AI provider, Anthropic. Your email, phone number and links are removed first; your name and work history stay in the text.",
    storage: "We don't keep a copy. Anthropic normally deletes the text within 30 days and does not train its models with it.",
    agree: "Agree and continue",
    cancel: "Cancel",
  },

  errors: {
    tooLong: "Your CV or the job ad is too long. Shorten the text and try again.",
    notConfigured: "The AI tools are not available right now.",
    busy: "The AI service is busy. Try again in a minute.",
    declined: "The AI service could not work with this text. Check the job ad and try again.",
    failed: "Something went wrong. Try again.",
    visitorLimit: "You have used the AI tools as often as one person can in a day. Try again tomorrow.",
    dailyLimit: "The free AI tools are used up for today. Try again tomorrow.",
    offline: "No connection to the server. Check your internet connection and try again.",
  } satisfies Record<AiErrorCode | "offline", string>,

  copy: "Copy",
  copied: "Copied",

  tailor: {
    title: "Improve your CV for this job",
    description: "Rewrites up to 5 of your bullets for this job and shows each one next to your own line. Takes about 20 seconds.",
    start: "Suggest improvements",
    again: "Suggest again",
    working: "Reading your CV and the job ad",
    letterLink: "Write a cover letter",
    count: (count: number) => `${plural(count, "suggestion")}. Read each one before you use it.`,
    none: "No suggestions: we found no bullet that new wording would bring closer to this job.",
    before: "Now",
    after: "Suggested",
    dismiss: "Dismiss",
    fillIn: "Replace the text in [brackets] with your own number.",
    gapsTitle: "Not found in your CV",
    gapsHint: "Add these only if you really have them.",
  },

  letter: {
    meta: {
      title: "Free AI Cover Letter Generator From Your CV | ATS Checker",
      description:
        "Write a short cover letter from your CV and the job ad. You can edit it before you copy it.",
    },
    title: "Write a cover letter",
    description: "A short first draft based on your CV and the job ad.",
    next: "Continue",
    jobAdHint: "The letter is written for this job.",
    motivationLabel: "Why do you want this job?",
    optional: "optional",
    motivationHint: "One or two sentences in your own words make the letter yours. Changing careers? Add something you planned, coordinated or led.",
    motivationPlaceholder: "I have used your app for years and would like to…",
    start: "Write my letter",
    again: "Write it again",
    working: "Writing your letter",
    resultLabel: "Your cover letter",
    resultHint: "Read it before you send it. You can edit it here. Replace [Your name] with your name.",
    notInCv: (items: string[]) => `Not in your CV: ${items.join(", ")}`,
  },
};
