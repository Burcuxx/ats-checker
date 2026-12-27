import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ArticleContent } from "@/components/blog/ArticleContent";
import { StructuredData } from "@/components/StructuredData";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextLink } from "@/components/ui/TextLink";
import { getArticle } from "@/lib/blog/articles";
import { pageMetadata } from "@/lib/metadata";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { blogMessages } from "@/messages/blog";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

/** The page and its metadata need the same article; this reads it once per visit. */
const readArticle = cache(getArticle);

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const article = await readArticle((await params).slug);
  if (!article) return {};
  const { slug, title, description } = article;
  return pageMetadata(`/blog/${slug}/`, { title: `${title} | ${SITE_NAME}`, description });
}

export default async function ArticlePage({ params }: PageProps) {
  const article = await readArticle((await params).slug);
  if (!article) notFound();
  const { slug, title, description, publishedOn, updatedAt } = article;
  const { allArticles, checkCv } = blogMessages;

  return (
    <main className="mx-auto max-w-[760px] px-4 pt-6 pb-16">
      <TextLink href="/blog/" className="text-sm">
        <span aria-hidden="true">←</span> {allArticles}
      </TextLink>
      <ArticleContent article={article} />
      <Card className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">{checkCv.title}</h2>
          <p className="mt-0.5 text-sm text-muted">{checkCv.text}</p>
        </div>
        <ButtonLink href="/" className="max-sm:w-full">
          {checkCv.button}
        </ButtonLink>
      </Card>
      <StructuredData
        data={{
          "@type": "BlogPosting",
          headline: title,
          description,
          datePublished: publishedOn,
          dateModified: updatedAt,
          url: `${SITE_URL}/blog/${slug}/`,
          publisher: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` },
        }}
      />
    </main>
  );
}
