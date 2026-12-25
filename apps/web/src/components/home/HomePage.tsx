import { CvChecker } from "@/components/cv-checker/CvChecker";
import { MESSAGES, type Locale } from "@/i18n";
import { Hero } from "./Hero";

export function HomePage({ locale }: { locale: Locale }) {
  const { hero, form } = MESSAGES[locale];

  return (
    <main className="mx-auto max-w-page px-4 pb-16 print:p-0">
      <Hero messages={hero} />
      <CvChecker formMessages={form} locale={locale} />
    </main>
  );
}
