"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { CvScanner } from "@/components/cv-checker/CvScanner";
import { ScanSummary } from "@/components/cv-checker/ScanSummary";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Textarea } from "@/components/ui/Textarea";
import type { LetterRequest, LetterResponse } from "@/lib/ai/api";
import { removeContactDetails } from "@/lib/ai/redact";
import { useAiRequest } from "@/lib/ai/use-ai-request";
import { saveScan, useSession, type Scan } from "@/lib/scan-session";
import { messages as siteMessages, type Messages } from "@/messages";
import { aiMessages } from "@/messages/ai";
import { AiConsent } from "./AiConsent";
import { AiError } from "./AiError";
import { CopyButton } from "./CopyButton";

const messages = aiMessages.letter;
const MAX_MOTIVATION = 600;

function Letter({ letter, notInCv }: LetterResponse) {
  const id = useId();
  const [text, setText] = useState(letter);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => headingRef.current?.focus(), []);

  return (
    <Card className="mt-4">
      <h2 ref={headingRef} tabIndex={-1} id={`${id}-title`} className="text-lg font-bold tracking-tight outline-none">
        {messages.resultLabel}
      </h2>
      <p id={`${id}-hint`} className="mt-1 mb-3 text-sm text-muted">
        {messages.resultHint}
      </p>
      {notInCv.length > 0 && <p className="mb-3 text-sm wrap-anywhere text-muted">{messages.notInCv(notInCv)}</p>}
      <Textarea
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-hint`}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="field-sizing-content min-h-96 p-4 leading-relaxed sm:text-[15px]"
      />
      <div className="mt-3">
        <CopyButton text={text} />
      </div>
    </Card>
  );
}

function LetterForm({ scan }: { scan: Scan }) {
  const { result, jobAd } = scan;
  const id = useId();
  const { aiConsent } = useSession();
  const [motivation, setMotivation] = useState("");
  const [isAsking, setIsAsking] = useState(false);
  const { state, send } = useAiRequest<LetterRequest, LetterResponse>("cover-letter");
  const isLoading = state.status === "loading";

  function write() {
    setIsAsking(false);
    void send({ cv: removeContactDetails(result.document.text), jobAd, motivation });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isLoading || isAsking) return;
    if (aiConsent) write();
    else setIsAsking(true);
  }

  return (
    <>
      <Card>
        <ScanSummary scan={scan} messages={siteMessages.scanSummary} />
        <form onSubmit={handleSubmit} className="mt-5">
          <label htmlFor={`${id}-motivation`} className="text-[15px] font-bold">
            {messages.motivationLabel}{" "}
            <span className="text-[13px] font-medium text-faint">({messages.optional})</span>
          </label>
          <p id={`${id}-motivation-hint`} className="mt-0.5 mb-2 text-[13px] text-muted">
            {messages.motivationHint}
          </p>
          <Textarea
            id={`${id}-motivation`}
            aria-describedby={`${id}-motivation-hint`}
            placeholder={messages.motivationPlaceholder}
            maxLength={MAX_MOTIVATION}
            rows={3}
            value={motivation}
            onChange={(event) => setMotivation(event.target.value)}
          />
          <div className="mt-4">
            {isAsking ? (
              <AiConsent onAgree={write} onCancel={() => setIsAsking(false)} />
            ) : (
              <Button type="submit" loading={isLoading} className="max-sm:w-full">
                {isLoading ? messages.working : state.status === "done" ? messages.again : messages.start}
              </Button>
            )}
          </div>
        </form>
        {state.status === "error" && <AiError code={state.code} />}
      </Card>
      {state.status === "done" && <Letter {...state.result} />}
    </>
  );
}

/** Uses the CV and the job ad of the last scan, and asks for them only when they are missing. */
export function CoverLetter({ formMessages }: { formMessages: Messages["form"] }) {
  const { scan } = useSession();
  if (scan?.jobAd.trim()) return <LetterForm scan={scan} />;

  return (
    <CvScanner
      messages={{ ...formMessages, submit: messages.next, jobAdHint: messages.jobAdHint }}
      jobAdRequired
      onScan={saveScan}
    />
  );
}
