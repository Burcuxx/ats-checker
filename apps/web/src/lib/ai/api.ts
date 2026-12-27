import { z } from "zod";

/** The limits keep the cost of a request low. A CV of five pages has about 15,000 characters. */
const cv = z.string().trim().min(1).max(20_000);
const jobAd = z.string().trim().min(1).max(15_000);

export const tailorRequestSchema = z.object({ cv, jobAd });
export const letterRequestSchema = z.object({ cv, jobAd, motivation: z.string().trim().max(600) });

export type TailorRequest = z.infer<typeof tailorRequestSchema>;
export type LetterRequest = z.infer<typeof letterRequestSchema>;

export type Suggestion = {
  original: string;
  text: string;
  /** What the job ad asks for that this line now shows. */
  requirement: string;
};

export type TailorResponse = {
  suggestions: Suggestion[];
  /** What the job ad asks for and the CV does not show. */
  gaps: string[];
};

export type LetterResponse = {
  letter: string;
  /** Invented numbers and skills that were still there after the correction. Usually empty. */
  notInCv: string[];
};

/** `notConfigured` means that the server has no valid Anthropic credentials. The limits are those of one day. */
export const AI_ERROR_CODES = ["tooLong", "notConfigured", "busy", "declined", "failed", "visitorLimit", "dailyLimit"] as const;
export type AiErrorCode = (typeof AI_ERROR_CODES)[number];
