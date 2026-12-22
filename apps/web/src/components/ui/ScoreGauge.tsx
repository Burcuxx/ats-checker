import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { toneOfScore, type ScoreTone } from "@/lib/tone";

const strokes: Record<ScoreTone, string> = { ok: "stroke-ok", warn: "stroke-warn", bad: "stroke-bad" };

const CIRCLE = { cx: 80, cy: 80, r: 68, fill: "none", strokeWidth: 13, pathLength: 100 };

type ScoreGaugeProps = {
  label: string;
  /** 0-100 */
  value: number;
  /** Defaults to a color based on the value. */
  tone?: ScoreTone;
};

/** Circular score out of 100 that fills up when it appears. */
export function ScoreGauge({ label, value, tone = toneOfScore(value) }: ScoreGaugeProps) {
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className="relative size-40"
    >
      <svg viewBox="0 0 160 160" className="-rotate-90" aria-hidden="true">
        <circle {...CIRCLE} className="stroke-track" />
        {value > 0 && (
          <circle
            {...CIRCLE}
            strokeLinecap="round"
            strokeDasharray="100"
            className={cn(
              "transition-[stroke-dashoffset] duration-1000 ease-out-soft [stroke-dashoffset:var(--remaining)] starting:[stroke-dashoffset:100]",
              strokes[tone],
            )}
            style={{ "--remaining": 100 - value } as CSSProperties}
          />
        )}
      </svg>
      <p className="absolute inset-0 grid place-content-center text-center">
        <span className="text-[44px] leading-none font-extrabold tracking-[-0.03em]">{value}</span>
        <span className="text-[13px] text-faint">/ 100</span>
      </p>
    </div>
  );
}
