import { Card } from "@/components/ui/Card";
import { Notice } from "@/components/ui/Notice";
import type { ReportMessages } from "@/messages/report";
import type { TextLine, TextPart } from "@/lib/analyzer";
import { cn } from "@/lib/cn";

type Messages = ReportMessages["atsView"];

const lineStyles: Record<TextLine["kind"], string> = {
  heading: "mt-1.5 break-after-avoid border-primary bg-primary/10 font-extrabold",
  weakBullet: "border-warn bg-warn-soft",
  text: "border-transparent",
};

// Contact details are also underlined, so that the two do not differ in color only
const markStyles = {
  keyword: "bg-ok/24 font-semibold text-ink",
  contact: "bg-primary/24 text-ink underline decoration-primary decoration-dotted underline-offset-3",
};

const swatchStyles: Record<keyof Messages["legend"], string> = {
  heading: "border-l-3 border-primary bg-primary/10 font-bold text-ink",
  weakBullet: "border-l-3 border-warn bg-warn-soft text-ink",
  keyword: cn("rounded-sm", markStyles.keyword),
  contact: cn("rounded-sm", markStyles.contact),
};

/** Each name is drawn the way it looks in the text. */
function Legend({ names, messages }: { names: (keyof Messages["legend"])[]; messages: Messages }) {
  return (
    <ul role="list" className="mb-3.5 flex break-after-avoid flex-wrap gap-2 text-[13px]">
      {names.map((name) => (
        <li key={name} className={cn("px-2 py-0.5", swatchStyles[name])}>
          {messages.legend[name]}
        </li>
      ))}
    </ul>
  );
}

/** The negative margin keeps the padding from looking like a space that is not in the text. */
function Part({ text, mark }: TextPart) {
  return mark ? <mark className={cn("-mx-0.5 rounded-sm px-0.5", markStyles[mark])}>{text}</mark> : text;
}

type AtsViewProps = { lines: TextLine[]; hasJobAd: boolean; messages: Messages };

/** The plain text of the CV, line by line. Shows what the reading order and the layout look like to an ATS. */
export function AtsView({ lines, hasJobAd, messages }: AtsViewProps) {
  return (
    <section>
      <h2 className="mb-1.5 text-[22px] font-extrabold tracking-tight">{messages.title}</h2>
      <p className="mb-3.5 text-muted">{messages.subtitle}</p>
      {lines.length ? (
        <Card>
          <Legend
            names={hasJobAd ? ["heading", "weakBullet", "keyword", "contact"] : ["heading", "weakBullet", "contact"]}
            messages={messages}
          />
          <div
            role="region"
            aria-label={messages.textLabel}
            tabIndex={0}
            className="max-h-[min(35rem,65svh)] overflow-y-auto rounded-xl border border-line bg-surface py-2.5 text-sm print:max-h-none print:overflow-visible print:box-decoration-clone print:text-xs"
          >
            {lines.map(({ kind, afterGap, parts }, index) => (
              <div
                key={index}
                className={cn(
                  "grid break-inside-avoid last:break-before-avoid grid-cols-[32px_minmax(0,1fr)] gap-2.5 border-l-3 py-0.5 pr-3.5 sm:grid-cols-[40px_minmax(0,1fr)]",
                  lineStyles[kind],
                  afterGap && "mt-3",
                )}
              >
                <span
                  aria-hidden="true"
                  className="text-right text-[11px] leading-5 font-normal text-faint tabular-nums select-none print:text-[10px] print:leading-4"
                >
                  {index + 1}
                </span>
                <span className="wrap-anywhere">
                  {kind !== "text" && <span className="sr-only select-none">{messages.legend[kind]}: </span>}
                  {parts.map((part, partIndex) => (
                    <Part key={partIndex} {...part} />
                  ))}
                </span>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <Notice>{messages.noText}</Notice>
      )}
    </section>
  );
}
