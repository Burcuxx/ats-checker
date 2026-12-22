import { Badge } from "@/components/ui/Badge";
import type { Tone } from "@/lib/tone";

type KeywordListProps = {
  title: string;
  /** Shown instead of the list when there are no keywords. */
  emptyText: string;
  keywords: string[];
  tone: Extract<Tone, "ok" | "bad">;
};

const titleStyles = { ok: "text-ok", bad: "text-bad" };

export function KeywordList({ title, emptyText, keywords, tone }: KeywordListProps) {
  return (
    <>
      <h4 className={`mt-4 mb-2 text-[13px] font-bold ${titleStyles[tone]}`}>
        {title} ({keywords.length})
      </h4>
      {keywords.length ? (
        <ul role="list" className="flex flex-wrap gap-1.5">
          {keywords.map((keyword) => (
            <li key={keyword}>
              <Badge tone={tone} className="text-[13px] font-medium whitespace-normal wrap-anywhere">
                {keyword}
              </Badge>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">{emptyText}</p>
      )}
    </>
  );
}
