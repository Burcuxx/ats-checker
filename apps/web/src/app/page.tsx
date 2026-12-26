import { CvChecker } from "@/components/cv-checker/CvChecker";
import { AtsSteps } from "@/components/home/AtsSteps";
import { Faq } from "@/components/home/Faq";
import { Hero } from "@/components/home/Hero";
import { pageMetadata } from "@/lib/metadata";
import { messages } from "@/messages";

export const metadata = pageMetadata("/", messages.meta);

export default function HomePage() {
  return (
    <main className="mx-auto max-w-page px-4 pb-16 print:p-0">
      <Hero messages={messages.hero} />
      <CvChecker formMessages={messages.form} />
      <AtsSteps messages={messages.atsSteps} />
      <Faq messages={messages.faq} />
    </main>
  );
}
