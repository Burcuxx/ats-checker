import { Card } from "@/components/ui/Card";
import { PageTitle } from "@/components/ui/PageTitle";
import { TextLink } from "@/components/ui/TextLink";
import { pageMetadata } from "@/lib/metadata";
import { privacyPolicy } from "@/messages/privacy";

export const metadata = pageMetadata("/privacy/", privacyPolicy.meta);

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-[760px] px-4 pt-6 pb-8">
      <Card className="text-base leading-[1.65] text-muted max-sm:p-5 sm:p-7 [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_strong]:font-semibold [&_strong]:text-ink">
        <PageTitle className="mb-1.5 text-ink">{privacyPolicy.title}</PageTitle>
        <p className="text-sm">{privacyPolicy.updated}</p>

        <div className="mt-5 rounded-xl bg-primary-soft px-4.5 py-4 text-ink">
          <h2 className="font-bold">{privacyPolicy.summaryTitle}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {privacyPolicy.summary.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>

        {privacyPolicy.sections.map(({ title, body }, index) => (
          <section key={title} className="mt-8">
            <h2 className="mb-2 text-xl font-bold tracking-tight text-ink">
              {index + 1}. {title}
            </h2>
            <div className="space-y-3">{body}</div>
          </section>
        ))}
      </Card>
      <TextLink href="/" className="mt-6 inline-block print:hidden">
        {privacyPolicy.openChecker}
      </TextLink>
    </main>
  );
}
