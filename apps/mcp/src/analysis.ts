import type { z } from "zod";
import { analyzeCv, buildActionPlan, type Bullet } from "@/lib/analyzer";
import { BULLET_MARK, judgeBullet } from "@/lib/analyzer/bullets";
import { describeFix, describeRequirement, reportMessages } from "@/messages/report";
import type { analyzeCvInput, analyzeCvOutput, checkBulletsInput, checkBulletsOutput } from "./schemas";

const LIST_NUMBER = /^\d{1,2}[.)]\s+/;

/** Without this, a list number would count as a result and a dash as the first word. */
const withoutListMark = (bullet: string) => bullet.replace(BULLET_MARK, "").replace(LIST_NUMBER, "");

const explainBullet = ({ text, issues }: Bullet) => ({
  text,
  issues: issues.map((id) => ({ id, ...reportMessages.bullets.issues[id] })),
});

/** The analysis of the web app, with every finding written out so that a model can use it. */
export function describeCv({ cvText, jobAd }: z.output<typeof analyzeCvInput>): z.output<typeof analyzeCvOutput> {
  const result = analyzeCv({ text: cvText, file: null }, jobAd);
  const { isEnglish, score, subscores, bullets, keywords, requirements } = result;

  return {
    score,
    subscores,
    isEnglish,
    actionPlan: buildActionPlan(result).map((fix) => describeFix(reportMessages, fix)),
    weakBullets: bullets.filter(({ issues }) => issues.length > 0).map(explainBullet),
    keywords,
    requirements:
      requirements?.map((requirement) => ({
        status: requirement.status,
        ...describeRequirement(reportMessages.jobMatch, requirement),
      })) ?? null,
  };
}

/** Judges bullets on their own, for example after they were rewritten. */
export function reviewBullets({ bullets }: z.output<typeof checkBulletsInput>): z.output<typeof checkBulletsOutput> {
  return {
    bullets: bullets.map(withoutListMark).map((text) => explainBullet({ text, issues: judgeBullet(text) })),
  };
}
