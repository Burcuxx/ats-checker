import type { ReactNode } from "react";

type AccordionItemProps = { title: string; children: ReactNode };

/** Expandable row based on the native <details> element, so it needs no JavaScript. */
export function AccordionItem({ title, children }: AccordionItemProps) {
  return (
    <details className="group smooth-details border-t border-line py-4 first:border-t-0 first:pt-0 last:pb-0">
      <summary className="touch-target flex cursor-pointer list-none justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <span
          aria-hidden="true"
          className="shrink-0 self-start text-xl leading-none font-normal text-faint print:hidden transition-transform duration-250 ease-out-soft group-open:rotate-45"
        >
          +
        </span>
      </summary>
      {/* The space above is padding inside the clipped box, so that it opens and closes with the text */}
      <div className="min-h-0 overflow-hidden">
        <div className="pt-2.5 text-sm text-muted">{children}</div>
      </div>
    </details>
  );
}
