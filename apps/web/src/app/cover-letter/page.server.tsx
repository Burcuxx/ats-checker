import { CoverLetter } from "@/components/ai/CoverLetter";
import { PageTitle } from "@/components/ui/PageTitle";
import { pageMetadata } from "@/lib/metadata";
import { messages } from "@/messages";
import { aiMessages } from "@/messages/ai";

export const metadata = pageMetadata("/cover-letter/", aiMessages.letter.meta);

export default function CoverLetterPage() {
  const { title, description } = aiMessages.letter;

  return (
    <main className="mx-auto max-w-[860px] px-4 pt-8 pb-16">
      <PageTitle>{title}</PageTitle>
      <p className="mt-2 mb-6 text-muted">{description}</p>
      <CoverLetter formMessages={messages.form} />
    </main>
  );
}
