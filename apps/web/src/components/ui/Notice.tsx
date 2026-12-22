import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import type { Tone } from "@/lib/tone";

const tones = {
  ok: "bg-ok-soft font-semibold text-ok",
  warn: "bg-warn-soft font-semibold text-warn",
  neutral: "bg-sunken text-muted",
} satisfies Partial<Record<Tone, string>>;

type NoticeProps = ComponentProps<"p"> & { tone?: keyof typeof tones };

/** Short message inside a card, for example when a list is empty. */
export function Notice({ tone = "neutral", className, ...props }: NoticeProps) {
  return <p className={cn("rounded-xl p-4 text-sm", tones[tone], className)} {...props} />;
}
