import { StructuredData } from "@/components/StructuredData";
import { AccordionItem } from "@/components/ui/Accordion";
import { Card } from "@/components/ui/Card";
import type { Messages } from "@/messages";
import { HomeSection } from "./HomeSection";

type FaqMessages = Messages["faq"];

/** Built from the visible text, so the two always match. */
const faqData = ({ items }: FaqMessages) => ({
  "@type": "FAQPage",
  mainEntity: Object.values(items).map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
});

export function Faq({ messages }: { messages: FaqMessages }) {
  return (
    <HomeSection title={messages.title}>
      <Card>
        {Object.entries(messages.items).map(([id, { question, answer }]) => (
          <AccordionItem key={id} title={question}>
            <p className="max-w-[65ch] leading-[1.55] text-pretty">{answer}</p>
          </AccordionItem>
        ))}
      </Card>
      <StructuredData data={faqData(messages)} />
    </HomeSection>
  );
}
