import type { ReactNode } from "react";
import { PageTitle } from "@/components/ui/PageTitle";
import { blogMessages } from "@/messages/blog";

/** The title of the blog and the frame around the list, or around the error that replaces it. */
export function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto max-w-page px-4 pt-8 pb-16">
      <PageTitle>{blogMessages.title}</PageTitle>
      <p className="mt-2 mb-6 text-muted">{blogMessages.description}</p>
      {children}
    </main>
  );
}
