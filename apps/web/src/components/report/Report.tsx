import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Tabs } from "@/components/ui/Tabs";
import type { ReportMessages } from "@/i18n/report";
import { buildActionPlan, type AnalysisResult } from "@/lib/analyzer";
import { prefersReducedMotion } from "@/lib/motion";
import { ActionPlan } from "./ActionPlan";
import { JobMatch } from "./JobMatch";
import { ScoreCard } from "./ScoreCard";

type ReportProps = { result: AnalysisResult; messages: ReportMessages };

function scrollTo(element: HTMLElement | null) {
  element?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

export function Report({ result, messages }: ReportProps) {
  const { checks, keywords, requirements } = result;
  const [tab, setTab] = useState<"plan" | "jobMatch">("plan");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const tabsRef = useRef<HTMLElement>(null);
  const fixes = buildActionPlan(result);
  const missingRequirements = requirements?.filter(({ status }) => status === "miss") ?? [];
  const missingCount = (keywords?.missing.length ?? 0) + missingRequirements.length;

  // Moves the page, the keyboard and screen readers to the new result
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    scrollTo(headingRef.current);
  }, [result]);

  function showJobMatch() {
    flushSync(() => setTab("jobMatch")); // A hidden panel cannot receive the focus
    tabsRef.current?.querySelector<HTMLElement>("[role=tabpanel]:not([hidden])")?.focus({ preventScroll: true });
    scrollTo(tabsRef.current);
  }

  return (
    <>
      <section className="mt-10">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="mb-1.5 scroll-mt-20 text-2xl font-extrabold tracking-tight outline-none"
        >
          {keywords ? messages.titleWithJobAd : messages.title}
        </h2>
        <p className="mb-4 text-muted">{keywords ? messages.subtitleWithJobAd : messages.subtitle}</p>
        <ScoreCard result={result} messages={messages} />
      </section>
      <section ref={tabsRef} aria-label={messages.tabs.label} className="mt-7 scroll-mt-20">
        <Tabs
          label={messages.tabs.label}
          value={tab}
          onChange={setTab}
          tabs={[
            {
              value: "plan",
              label: messages.tabs.plan,
              count: fixes.length,
              countLabel: messages.tabs.planCount(fixes.length),
              content: <ActionPlan fixes={fixes} checks={checks} messages={messages} onShowJobMatch={showJobMatch} />,
            },
            {
              value: "jobMatch",
              label: messages.tabs.jobMatch,
              count: missingCount,
              countLabel: messages.tabs.jobMatchCount(missingCount),
              content: <JobMatch keywords={keywords} requirements={requirements} messages={messages.jobMatch} />,
            },
          ]}
        />
      </section>
    </>
  );
}
