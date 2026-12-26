import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { CheckIcon } from "@/components/ui/icons";
import { MeterBar } from "@/components/ui/Meter";
import { Notice } from "@/components/ui/Notice";
import { describeRequirement, type ReportMessages } from "@/messages/report";
import type { AnalysisResult, KeywordMatch, Requirement } from "@/lib/analyzer";
import { KeywordList } from "./KeywordList";
import { PrintTitle } from "./PrintTitle";

type Messages = ReportMessages["jobMatch"];

function Keywords({ keywords, messages }: { keywords: KeywordMatch; messages: Messages }) {
  const { found, missing, other, percent } = keywords;

  return (
    <>
      {percent === null ? (
        <Notice>{messages.noKeywords}</Notice>
      ) : (
        <>
          <p className="text-sm text-muted">{messages.keywordsHint}</p>
          <div className="mt-3 flex items-center gap-3.5">
            <span className="text-[28px] font-extrabold tracking-tight tabular-nums">{messages.percent(percent)}</span>
            <MeterBar label={messages.keywordsTitle} value={percent} tone="primary" className="flex-1" />
          </div>
          <KeywordList title={messages.missing} emptyText={messages.noMissing} keywords={missing} tone="bad" />
          <KeywordList title={messages.found} emptyText={messages.noFound} keywords={found} tone="ok" />
        </>
      )}
      {other.length > 0 && (
        <>
          <h4 className="mt-4 mb-1 text-[13px] font-bold">{messages.otherTitle}</h4>
          <p className="mb-2 text-[13px] text-muted">{messages.otherHint}</p>
          <ul role="list" className="flex flex-wrap gap-1.5">
            {other.map(({ name, inCv }) => (
              <li key={name}>
                <Badge className="gap-1 text-[13px] font-medium whitespace-normal ring-1 ring-line ring-inset wrap-anywhere">
                  {name}
                  {inCv && (
                    <>
                      <CheckIcon width="14" height="14" className="shrink-0 text-ok" />
                      <span className="sr-only">{messages.inYourCv}</span>
                    </>
                  )}
                </Badge>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

const STATUS_TONES = { ok: "ok", miss: "bad", warn: "warn", unknown: "neutral" } as const;

function Requirements({ requirements, messages }: { requirements: Requirement[]; messages: Messages }) {
  return (
    <ul role="list">
      {requirements.map((requirement) => {
        const { title, detail } = describeRequirement(messages, requirement);
        return (
          <li
            key={title}
            className="grid grid-cols-[1fr_auto] items-start gap-x-3 gap-y-1 border-t border-line py-3 first:border-t-0 first:pt-0 last:pb-0"
          >
            <h4 className="text-sm font-bold">{title}</h4>
            <Badge tone={STATUS_TONES[requirement.status]}>{messages.statuses[requirement.status]}</Badge>
            <p className="col-span-2 text-[13px] text-muted">{detail}</p>
          </li>
        );
      })}
    </ul>
  );
}

function MatchCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="break-inside-avoid">
      <h3 className="mb-2 text-lg font-bold tracking-tight">{title}</h3>
      {children}
    </Card>
  );
}

type JobMatchProps = Pick<AnalysisResult, "keywords" | "requirements"> & { messages: Messages };

/** Compares the CV with the job ad. Requirements come first: missing one matters more than missing a skill. */
export function JobMatch({ keywords, requirements, messages }: JobMatchProps) {
  if (!keywords || !requirements) return <Notice className="print:hidden">{messages.noJobAd}</Notice>;
  const isOtherLanguage = requirements.some(({ id }) => id === "adLanguage");

  return (
    <section>
      <PrintTitle>{messages.title}</PrintTitle>
      <div className="grid items-start gap-4 min-[760px]:grid-cols-2">
        <MatchCard title={messages.requirementsTitle}>
          {requirements.length ? (
            <Requirements requirements={requirements} messages={messages} />
          ) : (
            <Notice>{messages.noRequirements}</Notice>
          )}
        </MatchCard>
        <MatchCard title={messages.keywordsTitle}>
          {isOtherLanguage && (
            <Notice tone="warn" className="mb-3 px-3 py-2.5 text-[13px]">
              {messages.otherLanguage}
            </Notice>
          )}
          <Keywords keywords={keywords} messages={messages} />
        </MatchCard>
      </div>
    </section>
  );
}
