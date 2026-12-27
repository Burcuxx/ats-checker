import Link from "next/link";
import { Card } from "@/components/ui/Card";
import type { ArticleSummary } from "@/lib/blog/articles";
import { ArticleDate } from "./ArticleDate";
import { CoverImage } from "./CoverImage";

type ArticleCardProps = { article: ArticleSummary; isFirst?: boolean };

export function ArticleCard({ article: { slug, title, description, publishedOn, cover }, isFirst }: ArticleCardProps) {
  return (
    <Card className="relative h-full overflow-hidden transition-colors hover:border-primary">
      {cover && (
        // No alternative text: the title next to it already says what the link is about
        <CoverImage
          cover={cover}
          alt=""
          sizes="(min-width: 1040px) 496px, (min-width: 860px) 50vw, 100vw"
          isFirst={isFirst}
          className="-mx-5.5 -mt-5.5 mb-4.5 w-[calc(100%+var(--spacing)*11)] max-w-none"
        />
      )}
      <ArticleDate date={publishedOn} />
      <h2 className="mt-1 text-xl font-bold tracking-tight">
        {/* The link covers the whole card */}
        <Link href={`/blog/${slug}/`} className="after:absolute after:inset-0 after:rounded-card">
          {title}
        </Link>
      </h2>
      <p className="mt-1.5 text-muted">{description}</p>
    </Card>
  );
}
