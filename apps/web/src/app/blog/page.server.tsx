import { ArticleCard } from "@/components/blog/ArticleCard";
import { BlogLayout } from "@/components/blog/BlogLayout";
import { Notice } from "@/components/ui/Notice";
import { getArticles } from "@/lib/blog/articles";
import { pageMetadata } from "@/lib/metadata";
import { blogMessages } from "@/messages/blog";

export const metadata = pageMetadata("/blog/", blogMessages.meta);
/** Built when someone visits, because the CMS does not run while the site is built. */
export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const articles = await getArticles();

  return (
    <BlogLayout>
      {articles.length ? (
        <ul role="list" className="grid gap-4 min-[860px]:grid-cols-2">
          {articles.map((article, index) => (
            <li key={article.slug}>
              <ArticleCard article={article} isFirst={index === 0} />
            </li>
          ))}
        </ul>
      ) : (
        <Notice>{blogMessages.empty}</Notice>
      )}
    </BlogLayout>
  );
}
