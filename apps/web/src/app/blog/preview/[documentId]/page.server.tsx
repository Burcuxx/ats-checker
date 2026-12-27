import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleContent } from "@/components/blog/ArticleContent";
import { Notice } from "@/components/ui/Notice";
import { getPreview } from "@/lib/blog/articles";
import { blogMessages } from "@/messages/blog";

type PageProps = {
  params: Promise<{ documentId: string }>;
  searchParams: Promise<{ status?: string; token?: string | string[] }>;
};

export const dynamic = "force-dynamic";

/** The address contains the token, so it is kept away from search engines and from the sites the article links to. */
export const metadata: Metadata = {
  title: blogMessages.preview.title,
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

/** Opened by "Open preview" in the admin panel, see apps/cms/config/admin.ts. */
export default async function PreviewPage({ params, searchParams }: PageProps) {
  const { documentId } = await params;
  const { status, token } = await searchParams;
  if (typeof token !== "string") notFound();
  const article = await getPreview(documentId, status === "published" ? "published" : "draft", token);
  if (!article) notFound();

  return (
    <main className="mx-auto max-w-[760px] px-4 pt-6 pb-16">
      <Notice>{blogMessages.preview.note}</Notice>
      <ArticleContent article={article} />
    </main>
  );
}
