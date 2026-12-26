import type { Check, Fix, MissingRequirement, Requirement } from "@/lib/analyzer";
import type { MessageText, ReportMessages } from "./types";

export { reportMessages } from "./report-messages";
export type { MessageText, ReportMessages };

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
