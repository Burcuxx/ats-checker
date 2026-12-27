import { PageTitle } from "@/components/ui/PageTitle";
import type { PreviewArticle } from "@/lib/blog/articles";
import { blogMessages } from "@/messages/blog";
import { ArticleBody } from "./ArticleBody";
import { ArticleDate } from "./ArticleDate";
import { CoverImage } from "./CoverImage";

type ArticleContentProps = {
  /** Only a draft in the preview can have empty fields. */
  article: Pick<PreviewArticle, "title" | "description" | "publishedOn" | "cover" | "body">;
};

/** An article from its title to its last line, the same on the blog and in the preview. */
export function ArticleContent({ article: { title, description, publishedOn, cover, body } }: ArticleContentProps) {
  return (
    <article className="mt-5">
      <PageTitle>{title || blogMessages.preview.untitled}</PageTitle>
      <p className="mt-3 text-lg text-muted">{description}</p>
      {publishedOn && (
        <div className="mt-3">
          <ArticleDate date={publishedOn} />
        </div>
      )}
      {cover && (
        <CoverImage
          cover={cover}
          alt={cover.alternativeText ?? ""}
          sizes="(min-width: 760px) 728px, 100vw"
          isFirst
          className="mt-6 rounded-card"
        />
      )}
      <ArticleBody body={body ?? ""} />
    </article>
  );
}
