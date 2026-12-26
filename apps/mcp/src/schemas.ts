import { z } from "zod";

const MAX_TEXT_LENGTH = 50_000;
/** Longer "words" are not text, for example an embedded image, and take the analyzer seconds to read. */
const MAX_WORD_LENGTH = 1000;

const longText = z
  .string()
  .trim()
  .max(MAX_TEXT_LENGTH)
  .refine((text) => text.split(/\s+/).every((word) => word.length <= MAX_WORD_LENGTH), {
    message: `Contains a word longer than ${MAX_WORD_LENGTH} characters. Send plain text only`,
  });

const percent = z.number().min(0).max(100);

const feedback = { title: z.string(), detail: z.string() };

const reviewedBullet = z.object({
  text: z.string(),
  issues: z.array(
    z.object({
      id: z.enum(["noNumber", "weak", "noVerb", "long", "short"]),
      name: z.string(),
      tip: z.string(),
    }),
  ),
});

export const analyzeCvInput = z.object({
  cvText: longText.min(1).describe("Plain text of the CV, with its line breaks"),
  jobAd: longText.optional().describe("Text of the job ad to compare the CV with"),
});

export const analyzeCvOutput = z.object({
  score: percent.describe(
    "Overall score. With a job ad, 30% of it is the keyword match, so it cannot be compared with a score without one",
  ),
  subscores: z.object({ format: percent, structure: percent, content: percent, keywords: percent.optional() }),
  isEnglish: z.boolean().describe("If false, do not rely on the result: the rules are made for CVs in English"),
  actionPlan: z.array(z.object(feedback)).describe("What to improve, most useful first"),
  weakBullets: z.array(reviewedBullet).describe("Experience bullets with at least one issue"),
  keywords: z
    .object({
      percent: percent.nullable().describe("Null when the ad contains nothing to compare"),
      found: z.array(z.string()),
      missing: z.array(z.string()),
      other: z
        .array(z.object({ name: z.string(), inCv: z.boolean() }))
        .describe("Names in the ad that may be skills too, such as products and abbreviations. Not part of the score"),
    })
    .nullable()
    .describe("Skills in the job ad. If it names only a few, also words it repeats. Null without a job ad"),
  requirements: z
    .array(z.object({ status: z.enum(["ok", "warn", "miss", "unknown"]), ...feedback }))
    .nullable()
    .describe("Years of experience, degree, languages, driving licence and the language of the ad. Null without a job ad"),
});

export const checkBulletsInput = z.object({
  bullets: z.array(z.string().trim().min(1).max(1000)).min(1).max(50),
});

export const checkBulletsOutput = z.object({ bullets: z.array(reviewedBullet) });

export const searchGuidelinesInput = z.object({
  query: z
    .string()
    .trim()
    .min(1)
    .max(1000)
    .describe("One question, or the bullet to improve together with the job, in English"),
  limit: z.number().int().min(1).max(10).default(5),
});

export const searchGuidelinesOutput = z.object({
  guidelines: z
    .array(z.object({ id: z.string(), topic: z.string(), title: z.string(), text: z.string() }))
    .describe("Closest in meaning first"),
});
