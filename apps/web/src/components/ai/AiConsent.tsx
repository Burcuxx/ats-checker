import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { TextButton } from "@/components/ui/TextLink";
import { PrivacyLink } from "@/components/layout/PrivacyLink";
import { giveAiConsent } from "@/lib/scan-session";
import { aiMessages } from "@/messages/ai";

type AiConsentProps = { onAgree: () => void; onCancel: () => void };

/** Asked once per visit, before the CV leaves the browser for the first time. */
export function AiConsent({ onAgree, onCancel }: AiConsentProps) {
  const { title, text, storage, agree, cancel } = aiMessages.consent;
  const headingRef = useRef<HTMLHeadingElement>(null);

  // It takes the place of the button that had the focus
  useEffect(() => headingRef.current?.focus(), []);

  function handleAgree() {
    giveAiConsent();
    onAgree();
  }

  return (
    <div className="rounded-xl bg-primary-soft p-4 text-sm">
      <h3 ref={headingRef} tabIndex={-1} className="text-[15px] font-bold outline-none">
        {title}
      </h3>
      <p className="mt-1.5">{text}</p>
      <p className="mt-1.5">
        {storage} <PrivacyLink />
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button onClick={handleAgree} className="max-sm:w-full">
          {agree}
        </Button>
        <TextButton onClick={onCancel} className="px-2 py-2.5 max-sm:w-full">
          {cancel}
        </TextButton>
      </div>
    </div>
  );
}
