"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { getConsent, getServerConsent, saveConsent, subscribeToConsent } from "@/lib/analytics/consent";
import { setAnalyticsEnabled } from "@/lib/analytics/google-analytics";
import type { Messages } from "@/messages";

type CookieConsentProps = {
  messages: Messages["cookies"];
  privacyLink: ReactNode;
};

/** Asks once whether visits may be counted, and turns Google Analytics on or off accordingly. */
export function CookieConsent(props: CookieConsentProps) {
  const { choice, isAsking } = useSyncExternalStore(subscribeToConsent, getConsent, getServerConsent);

  // Reads the saved choice itself: while the page starts, `choice` is still empty, which would delete the cookies
  // of a visitor who accepted
  useEffect(() => setAnalyticsEnabled(getConsent().choice === "granted"), [choice]);

  return isAsking && <ConsentQuestion {...props} isReopened={choice !== null} />;
}

type ConsentQuestionProps = CookieConsentProps & {
  /** The visitor opened it with the button in the footer, so it takes the focus and gives it back. */
  isReopened: boolean;
};

function ConsentQuestion({ messages, privacyLink, isReopened }: ConsentQuestionProps) {
  const { title, description, reject, accept } = messages;
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isReopened) return;
    const opener = document.activeElement;
    ref.current?.focus();
    return () => {
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [isReopened]);

  return (
    <section
      ref={ref}
      data-cookie-consent
      tabIndex={-1}
      aria-label={title}
      className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-[640px] animate-pop-in flex-wrap items-center gap-x-5 gap-y-3 rounded-card border border-line bg-surface p-4 shadow-popover outline-none print:hidden"
    >
      <div className="min-w-0 flex-1 basis-72 text-[13px] text-muted">
        <h2 className="text-sm font-bold text-ink">{title}</h2>
        <p>
          {description} {privacyLink}
        </p>
      </div>
      {/* Both choices look the same, so that neither is favored */}
      <div className="flex gap-2 max-sm:w-full">
        <Button variant="soft" onClick={() => saveConsent("denied")} className="max-sm:flex-1 pointer-coarse:min-h-11">
          {reject}
        </Button>
        <Button variant="soft" onClick={() => saveConsent("granted")} className="max-sm:flex-1 pointer-coarse:min-h-11">
          {accept}
        </Button>
      </div>
    </section>
  );
}
