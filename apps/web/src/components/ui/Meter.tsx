import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { toneOfScore, type Tone } from "@/lib/tone";

const fills: Record<Tone, string> = {
  ok: "bg-ok",
  warn: "bg-warn",
  bad: "bg-bad",
  primary: "bg-linear-90 from-primary to-primary-2",
  neutral: "bg-muted",
};

type MeterProps = {
  label: string;
  /** 0-100 */
  value: number;
  /** Defaults to a color based on the value. */
  tone?: Tone;
  className?: string;
};

const toPercent = (value: number) => Math.round(Math.min(100, Math.max(0, value)));

/** The bar alone, for places that show the label and the value themselves. */
export function MeterBar({ label, value, tone, className }: MeterProps) {
  const percent = toPercent(value);

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("h-2 overflow-hidden rounded-full bg-track", className)}
    >
      <div
        className={cn(
          "h-full w-(--value) rounded-full transition-[width] duration-1000 ease-out-soft starting:w-0",
          fills[tone ?? toneOfScore(percent)],
        )}
        style={{ "--value": `${percent}%` } as CSSProperties}
      />
    </div>
  );
}

export function Meter({ className, ...bar }: MeterProps) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <div className="flex justify-between text-[13px] font-semibold">
        <span>{bar.label}</span>
        <span className="text-muted tabular-nums">{toPercent(bar.value)}</span>
      </div>
      <MeterBar {...bar} />
    </div>
  );
}
