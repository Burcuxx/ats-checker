import { Card } from "@/components/ui/Card";
import type { Messages } from "@/messages";
import { HomeSection } from "./HomeSection";

/** Explains the stages a CV goes through in hiring software. The numbers show the order. */
export function AtsSteps({ messages }: { messages: Messages["atsSteps"] }) {
  return (
    <HomeSection title={messages.title} description={messages.description}>
      <ol role="list" className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(messages.steps).map(([id, { title, text }], index) => (
          <li key={id} className="grid">
            <Card className="p-4.5">
              <span className="mb-3 grid size-8 place-items-center rounded-full bg-linear-135 from-primary to-primary-2 text-[13px] font-bold text-on-primary">
                {index + 1}
              </span>
              <h3 className="mb-1 font-bold">{title}</h3>
              <p className="text-sm leading-[1.55] text-pretty text-muted">{text}</p>
            </Card>
          </li>
        ))}
      </ol>
    </HomeSection>
  );
}
