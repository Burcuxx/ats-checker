import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Meter } from "@/components/ui/Meter";
import { ScoreGauge } from "@/components/ui/ScoreGauge";
import type { ReportMessages } from "@/messages/report";
import type { AnalysisResult } from "@/lib/analyzer";
import { verdictOf } from "@/lib/report-level";

type ScoreCardProps = { result: AnalysisResult; messages: ReportMessages };

const SUBSCORES = ["format", "structure", "content", "keywords"] as const;

export function ScoreCard({ result, messages }: ScoreCardProps) {
  const { document, score, subscores, wordCount } = result;
  const { level, subject } = verdictOf(result);
  const [levels, verdicts] =
    subject === "job"
      ? [messages.levelsWithJobAd, messages.verdictsWithJobAd]
      : [messages.levels, messages.verdicts];
  const facts = [
    messages.words(wordCount),
    document.pageCount && messages.pages(document.pageCount),
    document.file ? `.${document.file.extension.toUpperCase()}` : messages.pastedText,
  ].filter(Boolean);

  return (
    <Card className="grid break-inside-avoid items-center gap-7 min-[760px]:grid-cols-[180px_1fr_1fr] print:grid-cols-[160px_1fr_1fr]">
      <div className="mx-auto">
        <ScoreGauge label={messages.scoreLabel} value={score} tone={level} />
      </div>
      <div className="text-center min-[760px]:text-left print:text-left">
        <Badge tone={level}>{levels[level]}</Badge>
        <h3 className="mt-2 mb-1 text-2xl font-bold tracking-tight text-balance">{verdicts[level]}</h3>
        <p className="text-muted">{facts.join(" · ")}</p>
      </div>
      <div className="grid gap-3.5">
        {SUBSCORES.map((id) => {
          const value = subscores[id];
          if (value === undefined) return null;
          const tone = id === "keywords" ? "primary" : undefined;
          return <Meter key={id} label={messages.subscores[id]} value={value} tone={tone} />;
        })}
      </div>
    </Card>
  );
}
