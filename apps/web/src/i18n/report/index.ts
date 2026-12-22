import type { Check, Fix, MissingRequirement, Requirement } from "@/lib/analyzer";
import type { Locale } from "..";
import { en } from "./en";
import { tr } from "./tr";
import type { MessageText, ReportMessages } from "./types";

export type { MessageText, ReportMessages };

export const REPORT_MESSAGES: Record<Locale, ReportMessages> = { en, tr };

// The casts are needed because TypeScript cannot see that an item always matches the function under its id.

export function describeCheck(messages: ReportMessages, check: Check): MessageText {
  return (messages.checks[check.id] as (check: Check) => MessageText)(check);
}

function describeMissingRequirement(messages: ReportMessages, requirement: MissingRequirement): MessageText {
  return (messages.missingRequirements[requirement.id] as (requirement: MissingRequirement) => MessageText)(requirement);
}

/** A requirement in the job match list, whether the CV meets it or not. */
export function describeRequirement(messages: ReportMessages["jobMatch"], requirement: Requirement): MessageText {
  return (messages.requirements[requirement.id] as (requirement: Requirement) => MessageText)(requirement);
}

export function describeFix(messages: ReportMessages, fix: Fix): MessageText {
  switch (fix.type) {
    case "check":
      return describeCheck(messages, fix.check);
    case "requirement":
      return describeMissingRequirement(messages, fix.requirement);
    case "keywords":
      return messages.missingKeywords(fix.keywords);
  }
}
