import { AccordionItem } from "@/components/ui/Accordion";
import { Card } from "@/components/ui/Card";
import type { Messages } from "@/messages";
import { HomeSection } from "./HomeSection";

type FaqMessages = Messages["faq"];

/** Describes the questions to search engines, built from the visible text so the two always match. */
function faqStructuredData({ items }: FaqMessages): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: Object.values(items).map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
  // An escaped "<" keeps the text from closing the script tag
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqStructuredData(messages) }} />
    </HomeSection>
  );
}
