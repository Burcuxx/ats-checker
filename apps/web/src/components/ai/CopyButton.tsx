import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { aiMessages } from "@/messages/ai";

const CONFIRMATION_MS = 2_000;

/** `label` tells screen readers what is copied when a page has several of these buttons. */
export function CopyButton({ text, label }: { text: string; label?: string }) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), CONFIRMATION_MS);
    return () => clearTimeout(timer);
  }, [isCopied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
    } catch {
      // The browser refused. The text can still be selected by hand.
    }
  }

  return (
    <Button variant="soft" onClick={copy} className="pointer-coarse:min-h-11">
      <span aria-live="polite">{isCopied ? aiMessages.copied : aiMessages.copy}</span>
      {label && <span className="sr-only"> {label}</span>}
    </Button>
  );
}
