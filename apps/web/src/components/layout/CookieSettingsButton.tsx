"use client";

import { askForConsent } from "@/lib/analytics/consent";

export function CookieSettingsButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={askForConsent}
      className="touch-target cursor-pointer underline underline-offset-2 hover:text-ink"
    >
      {label}
    </button>
  );
}
