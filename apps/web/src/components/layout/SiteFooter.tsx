import Link from "next/link";
import { messages } from "@/messages";

export function SiteFooter() {
  const { disclaimer, privacy, opensInNewTab } = messages.footer;

  return (
    <footer className="mx-auto flex max-w-page flex-wrap justify-center gap-x-4 gap-y-3 px-4 pt-6 pb-8 text-center text-[13px] text-faint print:hidden">
      <p>{disclaimer}</p>
      {/* A new tab, because leaving the page would clear the CV and the report */}
      <Link
        href="/privacy/"
        target="_blank"
        className="touch-target underline underline-offset-2 hover:text-ink"
      >
        {privacy}
        <span className="sr-only"> ({opensInNewTab})</span>
      </Link>
    </footer>
  );
}
