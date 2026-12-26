import { useId, type ReactNode } from "react";

type HomeSectionProps = { title: string; description?: string; children: ReactNode };

/** A titled block below the CV form. Left out of the printed report. */
export function HomeSection({ title, description, children }: HomeSectionProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="mt-16 print:hidden">
      <div className="mb-5 max-w-[640px]">
        <h2 id={titleId} className="text-[clamp(24px,3.4vw,32px)] leading-[1.15] font-extrabold tracking-[-0.02em]">
          {title}
        </h2>
        {description && <p className="mt-2 text-pretty text-muted">{description}</p>}
      </div>
      {children}
    </section>
  );
}
