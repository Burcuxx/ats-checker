/** A search and the chunks that answer it. Any of them counts as a correct result. */
export type Question = { query: string; answers: string[] };

const question = (query: string, ...answers: string[]): Question => ({ query, answers });

// Both sets were written before the search was tuned, in the words of a user or as the weak bullet itself.

/** For comparing ways to search. */
export const TUNING_QUESTIONS: Question[] = [
  question("My achievements were never tracked, how can I quantify them?", "writing-bullets/find-a-number-when-you-did-not-measure-anything"),
  question("Can I make up a percentage to sound better?", "writing-bullets/never-invent-numbers-or-achievements"),
  question("Responsible for the company website", "writing-bullets/replace-responsible-for-and-other-weak-phrases"),
  question("I coached two new hires but I was not their boss", "writing-bullets/show-leadership-and-mentoring"),
  question("Should I say I or we when describing a job?", "writing-bullets/use-the-right-tense-and-leave-out-i", "writing-bullets/show-your-own-part-in-teamwork"),
  question("My sentences are too long", "writing-bullets/keep-a-bullet-to-one-or-two-lines"),
  question("Developed chatbots with LangChain and vector databases", "bullet-examples/ai-and-machine-learning-engineer"),
  question("Built REST APIs in Node.js", "bullet-examples/software-developer"),
  question("Posted on Instagram and wrote articles", "bullet-examples/content-and-social-media"),
  question("Handled complaints on the phone", "bullet-examples/customer-support"),
  question("Ran paid ads on Facebook and Google", "bullet-examples/digital-marketing-and-seo"),
  question("Screened candidates and planned interviews", "bullet-examples/human-resources-and-recruiting"),
  question("I just graduated and have no work experience", "bullet-examples/internships-student-projects-and-first-jobs"),
  question("The ad wants Kubernetes but I only know Docker", "tailoring/handle-a-skill-you-do-not-have"),
  question("They ask for 5 years and I have 3", "tailoring/apply-with-fewer-years-of-experience-than-the-ad-asks-for"),
  question("Is hiding white keywords in the page a good trick?", "tailoring/do-not-stuff-the-cv-with-keywords"),
  question("Moving from teaching into tech", "tailoring/explain-a-change-of-career"),
  question("Is a two column template ok?", "layout-and-format/use-a-single-column"),
  question("I show my skill levels as stars", "layout-and-format/do-not-put-information-in-images-or-icons"),
  question("I was unemployed for a year", "layout-and-format/deal-with-a-gap-in-your-career"),
  question("How many pages should it have?", "layout-and-format/choose-the-right-length"),
  question("My document was photographed and the text can't be selected", "layout-and-format/fix-a-scanned-or-unreadable-pdf"),
  question("I want to give a figure but I have no measurements", "writing-bullets/find-a-number-when-you-did-not-measure-anything"),
  question("May I write about an achievement that never happened?", "writing-bullets/never-invent-numbers-or-achievements"),
  question("I showed new colleagues the ropes", "writing-bullets/show-leadership-and-mentoring"),
  question("I developed AI agents", "bullet-examples/ai-and-machine-learning-engineer"),
  question("I organized the shipments in a warehouse", "bullet-examples/operations-and-logistics"),
  question("I don't know the software that the ad asks for", "tailoring/handle-a-skill-you-do-not-have"),
  question("Which language should I write my CV in?", "tailoring/match-the-language-of-the-job-ad"),
  question("I am switching to a different profession", "tailoring/explain-a-change-of-career"),
  question("Should I put a photo on my CV?", "layout-and-format/decide-on-a-photo-and-personal-details"),
  question("Should I send Word or PDF?", "layout-and-format/choose-pdf-or-word"),
  question("I wrote my phone number in the page header", "layout-and-format/keep-contact-details-in-the-main-text"),
  question("I am returning to work after maternity leave", "layout-and-format/deal-with-a-gap-in-your-career"),
  question("What should I call the sections?", "layout-and-format/use-standard-section-headings"),
];

/** Never used for a decision, so they show how the search does on questions it was not tuned for. */
export const CHECK_QUESTIONS: Question[] = [
  question("Which verb should I start with instead of made?", "writing-bullets/choose-a-precise-action-verb"),
  question("What should a good achievement sentence contain?", "writing-bullets/build-a-bullet-from-action-work-and-result"),
  question("Which of my tasks should come first under a job?", "writing-bullets/put-the-most-relevant-bullets-first"),
  question("It was a group effort, how do I say what I did?", "writing-bullets/show-your-own-part-in-teamwork"),
  question("Closed deals with enterprise clients", "bullet-examples/sales"),
  question("Made dashboards in Tableau", "bullet-examples/data-analyst"),
  question("Prepared invoices and tax returns", "bullet-examples/finance-and-accounting"),
  question("Drew wireframes in Figma", "bullet-examples/product-and-ux-designer"),
  question("Coordinated a budget and deadlines across departments", "bullet-examples/project-manager"),
  question("Should I write SEO or the full term?", "tailoring/write-out-abbreviations-once"),
  question("What do I put in the profile section at the top?", "tailoring/write-a-summary-for-this-job"),
  question("My official title was Ninja, nobody understands it", "tailoring/use-a-job-title-that-recruiters-search-for"),
  question("Is it enough to list Python under skills?", "tailoring/prove-a-skill-in-your-experience-not-only-in-a-list"),
  question("Can I call the experience part My Story?", "layout-and-format/use-standard-section-headings"),
  question("Is Jan 2020 or 01/2020 better?", "layout-and-format/write-dates-in-one-clear-format"),
  question("What should I call the PDF?", "layout-and-format/name-the-file-clearly"),
  question("What can I write instead of helped?", "writing-bullets/replace-responsible-for-and-other-weak-phrases", "writing-bullets/choose-a-precise-action-verb"),
  question("How do I show my success with numbers?", "writing-bullets/add-a-number-to-a-bullet", "writing-bullets/find-a-number-when-you-did-not-measure-anything"),
  question("I taught maths to high school students", "bullet-examples/teaching-and-training"),
  question("I developed a mobile app", "bullet-examples/software-developer"),
  question("Should I copy the exact wording of the ad?", "tailoring/use-the-words-of-the-job-ad"),
  question("Can I use a table?", "layout-and-format/avoid-tables-and-text-boxes"),
  question("Where do I put my certificates?", "layout-and-format/list-education-and-certificates"),
];
