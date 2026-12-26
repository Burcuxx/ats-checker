import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Notice } from "@/components/ui/Notice";
import type { ReportMessages } from "@/messages/report";
import type { Bullet, BulletIssue } from "@/lib/analyzer";
import { PrintTitle } from "./PrintTitle";

type Messages = ReportMessages["bullets"];

/** The kinds of issues in the bullets, most common first. */
function countIssues(bullets: Bullet[]): [BulletIssue, number][] {
  const counts = new Map<BulletIssue, number>();
  for (const issue of bullets.flatMap(({ issues }) => issues)) counts.set(issue, (counts.get(issue) ?? 0) + 1);
  return [...counts].sort(([, a], [, b]) => b - a);
}

/** Each tip is shown once here instead of under every bullet, because most bullets share the same issues. */
function Tips({ bullets, messages }: { bullets: Bullet[]; messages: Messages }) {
  return (
    // Sticks only where the whole card fits on the screen, otherwise the last tips would be cut off
    <Card className="[@media(min-width:760px)_and_(min-height:700px)]:sticky [@media(min-width:760px)_and_(min-height:700px)]:top-20">
      <h3 className="mb-3.5 text-lg font-bold tracking-tight">{messages.tipsTitle}</h3>
      <ul role="list" className="grid gap-4">
        {countIssues(bullets).map(([issue, count]) => (
          <li key={issue}>
            <Badge tone="warn">
              {messages.issues[issue].name} · {count}
            </Badge>
            <p className="mt-1.5 text-sm text-muted">{messages.issues[issue].tip}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function BulletList({ bullets, messages }: { bullets: Bullet[]; messages: Messages }) {
  return (
    <Card>
      <h3 className="mb-3.5 text-lg font-bold tracking-tight">{messages.listTitle}</h3>
      <ul role="list">
        {bullets.map(({ text, issues }, index) => (
          <li
            key={index}
            className="border-t border-line py-3.5 first:border-t-0 first:pt-0 last:pb-0 print:flex print:items-start print:justify-between print:gap-4"
          >
            <p className="min-w-0 text-[15px] wrap-anywhere print:text-sm">{text}</p>
            <ul role="list" className="mt-2 flex flex-wrap gap-1.5 print:mt-0 print:max-w-48 print:shrink-0 print:justify-end">
              {issues.map((issue) => (
                <li key={issue}>
                  <Badge tone="warn">{messages.issues[issue].name}</Badge>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** Shows which lines of the experience section could be stronger, and how. */
export function Bullets({ bullets, messages }: { bullets: Bullet[]; messages: Messages }) {
  if (!bullets.length) {
    return (
      <section>
        <PrintTitle>{messages.title}</PrintTitle>
        <Notice>{messages.noBullets}</Notice>
      </section>
    );
  }
  const weak = bullets.filter(({ issues }) => issues.length > 0);

  return (
    <section>
      <h2 className="mb-1.5 text-[22px] font-extrabold tracking-tight">{messages.title}</h2>
      <p className="mb-3.5 text-muted">{messages.summary(bullets.length, weak.length)}</p>
      {weak.length ? (
        <div className="grid items-start gap-4 min-[760px]:grid-cols-[280px_minmax(0,1fr)]">
          <Tips bullets={weak} messages={messages} />
          <BulletList bullets={weak} messages={messages} />
        </div>
      ) : (
        <Notice tone="ok">{messages.allGood}</Notice>
      )}
    </section>
  );
}
