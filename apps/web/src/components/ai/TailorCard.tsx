import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import type { Suggestion, TailorRequest, TailorResponse } from "@/lib/ai/api";
import { removeContactDetails } from "@/lib/ai/redact";
import { useAiRequest } from "@/lib/ai/use-ai-request";
import { useSession, type Scan } from "@/lib/scan-session";
import { aiMessages } from "@/messages/ai";
import { AiConsent } from "./AiConsent";
import { AiError } from "./AiError";
import { CopyButton } from "./CopyButton";

const messages = aiMessages.tailor;

function SuggestionItem({ suggestion, onDismiss }: { suggestion: Suggestion; onDismiss: () => void }) {
  const { original, text, requirement } = suggestion;

  return (
    <li className="border-t border-line py-4 first:border-t-0 last:pb-0">
      <Badge tone="primary" className="whitespace-normal">
        {requirement}
      </Badge>
      <dl className="mt-2.5 grid gap-3 wrap-anywhere min-[760px]:grid-cols-2">
        <div className="rounded-xl bg-sunken p-3.5">
          <dt className="text-xs font-bold text-muted">{messages.before}</dt>
          <dd className="mt-1 text-sm text-muted">{original}</dd>
        </div>
        <div className="rounded-xl bg-ok-soft p-3.5">
          <dt className="text-xs font-bold text-ok">{messages.after}</dt>
          <dd className="mt-1 text-[15px]">{text}</dd>
        </div>
      </dl>
      {/\[[^\]]+\]/.test(text) && <p className="mt-2 text-[13px] text-warn">{messages.fillIn}</p>}
      <div className="mt-3 flex items-center gap-3">
        <CopyButton text={text} label={text} />
        <button
          type="button"
          onClick={onDismiss}
          className="touch-target cursor-pointer px-2 py-2.5 text-sm font-semibold text-muted hover:text-ink"
        >
          {messages.dismiss}
          <span className="sr-only"> {text}</span>
        </button>
      </div>
    </li>
  );
}

function Results({ suggestions: all, gaps }: TailorResponse) {
  const [dismissed, setDismissed] = useState<Suggestion[]>([]);
  const suggestions = all.filter((suggestion) => !dismissed.includes(suggestion));

  return (
    <div className="mt-5 border-t border-line pt-5">
      {all.length ? (
        <>
          <p role="status" className="text-sm text-muted">
            {messages.count(suggestions.length)}
          </p>
          <ul role="list">
            {suggestions.map((suggestion) => (
              <SuggestionItem
                key={suggestion.original}
                suggestion={suggestion}
                onDismiss={() => setDismissed([...dismissed, suggestion])}
              />
            ))}
          </ul>
        </>
      ) : (
        <Notice role="status">{messages.none}</Notice>
      )}
      {gaps.length > 0 && (
        <div className="mt-5">
          <h3 className="text-[15px] font-bold">{messages.gapsTitle}</h3>
          <p className="mt-0.5 mb-2.5 text-[13px] text-muted">{messages.gapsHint}</p>
          <ul role="list" className="flex flex-wrap gap-1.5">
            {gaps.map((gap) => (
              <li key={gap}>
                <Badge tone="warn" className="whitespace-normal">
                  {gap}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** The entry to the AI tools in the report. Shown only when a job ad was given. */
export function TailorCard({ scan: { result, jobAd } }: { scan: Scan }) {
  const { aiConsent } = useSession();
  const [isAsking, setIsAsking] = useState(false);
  const { state, send } = useAiRequest<TailorRequest, TailorResponse>("tailor");
  const isLoading = state.status === "loading";

  function start() {
    setIsAsking(false);
    void send({ cv: removeContactDetails(result.document.text), jobAd });
  }

  return (
    <Card className="mt-4 print:hidden">
      <div className="flex items-center justify-between gap-x-8 gap-y-4 max-[859px]:flex-wrap">
        <div>
          <h2 className="text-lg font-bold tracking-tight">{messages.title}</h2>
          <p className="mt-1 text-sm text-muted">{messages.description}</p>
        </div>
        {!isAsking && (
          <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-3 max-sm:w-full min-[860px]:flex-row-reverse">
            <Button loading={isLoading} onClick={() => (aiConsent ? start() : setIsAsking(true))} className="max-sm:w-full">
              {isLoading ? messages.working : state.status === "done" ? messages.again : messages.start}
            </Button>
            <TextLink href="/cover-letter/" className="text-sm max-sm:w-full max-sm:py-2 max-sm:text-center">
              {messages.letterLink} <span aria-hidden="true">→</span>
            </TextLink>
          </div>
        )}
      </div>
      {isAsking && (
        <div className="mt-4">
          <AiConsent onAgree={start} onCancel={() => setIsAsking(false)} />
        </div>
      )}
      {state.status === "error" && <AiError code={state.code} />}
      {state.status === "done" && <Results {...state.result} />}
    </Card>
  );
}
