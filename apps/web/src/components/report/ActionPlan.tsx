import { AccordionItem } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { CheckIcon } from "@/components/ui/icons";
import { Notice } from "@/components/ui/Notice";
import { describeCheck, describeFix, type ReportMessages } from "@/messages/report";
import type { Check, Fix } from "@/lib/analyzer";
import { cn } from "@/lib/cn";

type ActionPlanProps = {
  fixes: Fix[];
  checks: Check[];
  messages: ReportMessages;
  onShowTab: (tab: LinkedTab) => void;
};

/** The tabs that a plan item can lead to. */
type LinkedTab = "jobMatch" | "bullets";

function linkedTabOf(fix: Fix): LinkedTab | null {
  if (fix.type === "keywords") return "jobMatch";
  if (fix.type === "check" && (fix.check.id === "bulletNumbers" || fix.check.id === "bulletVerbs")) return "bullets";
  return null;
}

type Priority = keyof ReportMessages["actionPlan"]["priorities"];

function priorityOf(fix: Fix): Priority {
  if (fix.type !== "check") return "worthFixing";
  if (fix.check.id === "jobAd") return "suggested";
  return fix.check.status === "fail" ? "critical" : "worthFixing";
}

/** The order of the groups, which is also the order buildActionPlan uses. */
const PRIORITIES = ["critical", "suggested", "worthFixing"] as const;

const TONES = { critical: "bad", worthFixing: "warn", suggested: "primary" } as const;

const numberStyles: Record<Priority, string> = {
  critical: "bg-bad-soft text-bad",
  worthFixing: "bg-warn-soft text-warn",
  suggested: "bg-primary-soft text-primary",
};

export function ActionPlan({ fixes, checks, messages, onShowTab }: ActionPlanProps) {
  const { title, subtitle, nothingToFix, priorities, passedChecks, showAllSkills, showBullets } = messages.actionPlan;
  const linkTexts: Record<LinkedTab, string> = { jobMatch: showAllSkills, bullets: showBullets };
  const items = fixes.map((fix, index) => ({
    number: index + 1,
    linkedTab: linkedTabOf(fix),
    priority: priorityOf(fix),
    text: describeFix(messages, fix),
  }));
  const groups = PRIORITIES.map((priority) => ({
    priority,
    items: items.filter((item) => item.priority === priority),
  })).filter(({ items }) => items.length > 0);
  const passed = checks.filter(({ status }) => status === "pass");

  return (
    <section>
      <h2 className="mb-1.5 text-[22px] font-extrabold tracking-tight">{title}</h2>
      <p className="mb-3.5 text-muted">{subtitle}</p>
      <Card>
        {groups.map(({ priority, items }) => (
          <div key={priority} className="border-t border-line py-5 first:border-t-0 first:pt-0">
            <h3 className="mb-3.5">
              <Badge tone={TONES[priority]}>
                {priorities[priority]} · {items.length}
              </Badge>
            </h3>
            <ol role="list" start={items[0].number} className="grid gap-5">
              {items.map(({ number, linkedTab, text }) => (
                <li key={number} className="grid grid-cols-[34px_1fr] gap-3.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid size-8.5 place-items-center rounded-[10px] text-sm font-extrabold",
                      numberStyles[priority],
                    )}
                  >
                    {number}
                  </span>
                  <div className="min-w-0 wrap-anywhere">
                    <h4 className="text-[15px] font-bold">{text.title}</h4>
                    <p className="mt-0.5 text-sm text-muted">{text.detail}</p>
                    {linkedTab && (
                      <button
                        type="button"
                        onClick={() => onShowTab(linkedTab)}
                        className="touch-target mt-1.5 cursor-pointer text-sm font-semibold text-primary hover:underline print:hidden"
                      >
                        {linkTexts[linkedTab]} <span aria-hidden="true">→</span>
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ))}
        {!groups.length && (
          <Notice tone="ok" className="mb-4">
            {nothingToFix}
          </Notice>
        )}
        {passed.length > 0 && (
          <AccordionItem title={passedChecks(passed.length)}>
            <ul role="list" className="grid gap-2">
              {passed.map((check) => {
                const text = describeCheck(messages, check);
                return (
                  <li key={check.id} className="flex gap-2 wrap-anywhere">
                    <CheckIcon width="16" height="16" className="mt-0.5 shrink-0 text-ok" />
                    <span>
                      <strong className="font-semibold text-ink">{text.title}</strong> · {text.detail}
                    </span>
                  </li>
                );
              })}
            </ul>
          </AccordionItem>
        )}
      </Card>
    </section>
  );
}
