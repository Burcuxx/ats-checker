import Link from "next/link";
import { messages } from "@/messages";

/** Opens a new tab, because leaving the page would clear the CV and the report. */
export function PrivacyLink() {
  return (
    <Link href="/privacy/" target="_blank" className="touch-target underline underline-offset-2 hover:text-ink">
      {messages.footer.privacy}
      <span className="sr-only"> ({messages.footer.opensInNewTab})</span>
    </Link>
  );
}
