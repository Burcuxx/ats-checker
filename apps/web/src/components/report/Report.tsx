import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { TailorCard } from "@/components/ai/TailorCard";
import { Notice } from "@/components/ui/Notice";
import { Tabs } from "@/components/ui/Tabs";
import type { ReportMessages } from "@/messages/report";
import { buildActionPlan } from "@/lib/analyzer";
import { WITH_SERVER } from "@/lib/features";
import { prefersReducedMotion } from "@/lib/motion";
import type { Scan } from "@/lib/scan-session";
import { ActionPlan } from "./ActionPlan";
import { AtsView } from "./AtsView";
import { Bullets } from "./Bullets";
import { JobMatch } from "./JobMatch";
import { SaveReport } from "./SaveReport";
import { ScoreCard } from "./ScoreCard";

type ReportTab = "plan" | "jobMatch" | "bullets" | "atsView";

type ReportProps = { scan: Scan; messages: ReportMessages };

function scrollTo(element: HTMLElement | null) {
  element?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

export function Report({ scan, messages }: ReportProps) {
  const { result } = scan;
  const { checks, bullets, isEnglish, keywords, requirements } = result;
  const [tab, setTab] = useState<ReportTab>("plan");
  const [scannedAt] = useState(() => new Date()); // Every scan mounts a new report
  const cvName = result.document.file?.name;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const tabsRef = useRef<HTMLElement>(null);
  const fixes = buildActionPlan(result);
  const missingRequirements = requirements?.filter(({ status }) => status === "miss") ?? [];
  const weakBulletCount = bullets.filter(({ issues }) => issues.length > 0).length;
  const missingCount = (keywords?.missing.length ?? 0) + missingRequirements.length;

  // Moves the page, the keyboard and screen readers to the new result
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    scrollTo(headingRef.current);
  }, [result]);

  function showTab(target: ReportTab) {
    flushSync(() => setTab(target)); // A hidden panel cannot receive the focus
    tabsRef.current?.querySelector<HTMLElement>("[role=tabpanel]:not([hidden])")?.focus({ preventScroll: true });
    scrollTo(tabsRef.current);
  }

  return (
    <>
      <section className="mt-10 print:mt-0">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="mb-1.5 scroll-mt-20 text-2xl font-extrabold tracking-tight outline-none"
        >
          {keywords ? messages.titleWithJobAd : messages.title}
        </h2>
        <p className="mb-4 text-muted">{keywords ? messages.subtitleWithJobAd : messages.subtitle}</p>
        <p className="mb-4 hidden text-sm wrap-anywhere text-muted print:block">
          {cvName && `${cvName} · `}
          {messages.scannedOn(scannedAt)}
        </p>
        {!isEnglish && (
          <div className="mb-4">
            <Notice tone="warn">{messages.notEnglish}</Notice>
          </div>
        )}
        <ScoreCard result={result} messages={messages} />
        {WITH_SERVER && scan.jobAd.trim() && <TailorCard scan={scan} />}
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
              count: { value: fixes.length, label: messages.tabs.planCount(fixes.length) },
              content: <ActionPlan fixes={fixes} checks={checks} messages={messages} onShowTab={showTab} />,
            },
            {
              value: "jobMatch",
              label: messages.tabs.jobMatch,
              count: { value: missingCount, label: messages.tabs.jobMatchCount(missingCount) },
              content: <JobMatch keywords={keywords} requirements={requirements} messages={messages.jobMatch} />,
            },
            {
              value: "bullets",
              label: messages.tabs.bullets,
              count: { value: weakBulletCount, label: messages.tabs.bulletsCount(weakBulletCount) },
              content: <Bullets bullets={bullets} messages={messages.bullets} />,
            },
            {
              value: "atsView",
              label: messages.tabs.atsView,
              content: <AtsView lines={result.textLines} hasJobAd={keywords !== null} messages={messages.atsView} />,
            },
          ]}
        />
        <SaveReport fileName={messages.save.fileName(scannedAt, cvName)} messages={messages.save} />
      </section>
    </>
  );
}
