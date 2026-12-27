import { CvChecker } from "@/components/cv-checker/CvChecker";
import { AtsSteps } from "@/components/home/AtsSteps";
import { Faq } from "@/components/home/Faq";
import { Hero } from "@/components/home/Hero";
import { StructuredData } from "@/components/StructuredData";
import { pageMetadata } from "@/lib/metadata";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { messages } from "@/messages";

export const metadata = pageMetadata("/", messages.meta);

const application = {
  "@type": "WebApplication",
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  description: messages.meta.description,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  inLanguage: "en",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
};

export default function HomePage() {
  return (
    <main className="mx-auto max-w-page px-4 pb-16 print:p-0">
      <Hero messages={messages.hero} />
      <CvChecker formMessages={messages.form} />
      <AtsSteps messages={messages.atsSteps} />
      <Faq messages={messages.faq} />
      <StructuredData data={application} />
    </main>
  );
}
