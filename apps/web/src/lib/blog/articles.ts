import { BASE_PATH } from "@/lib/site";

export const CMS_URL = process.env.CMS_URL ?? "http://localhost:1337";

/** A new or changed article shows up after a minute on the server, and right away during development. */
const CACHE_SECONDS = process.env.NODE_ENV === "production" ? 60 : 0;
const MAX_ARTICLES = 100;

export type Cover = { url: string; alternativeText: string | null; width: number; height: number };

export type ArticleSummary = {
  title: string;
  slug: string;
  description: string;
  /** "2026-12-27" */
  publishedOn: string;
  cover: Cover | null;
};

/** The body is Markdown. */
export type Article = ArticleSummary & { body: string; updatedAt: string };

const SUMMARY_FIELDS = ["title", "slug", "description", "publishedOn"];

const COVER = { "populate[cover][fields]": "url,alternativeText,width,height" };

async function readCms<T>(path: string, query: Record<string, string>, init: RequestInit): Promise<T | null> {
  const response = await fetch(`${CMS_URL}/api/${path}?${new URLSearchParams({ ...COVER, ...query })}`, init);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`The CMS answered with status ${response.status}`);
  return (await response.json()).data;
}

const readArticles = async <T>(query: Record<string, string>) =>
  (await readCms<T[]>("articles", query, { next: { revalidate: CACHE_SECONDS } })) ?? [];

/** Published articles, newest first. */
export const getArticles = () =>
  readArticles<ArticleSummary>({
    fields: SUMMARY_FIELDS.join(","),
    sort: "publishedOn:desc",
    "pagination[pageSize]": String(MAX_ARTICLES),
  });

export async function getArticle(slug: string): Promise<Article | null> {
  const [article] = await readArticles<Article>({ "filters[slug][$eq]": slug });
  return article ?? null;
}

/** A draft can be saved before its required fields are filled in. */
export type PreviewArticle = Omit<Article, "title" | "description" | "publishedOn" | "body"> & {
  [Field in "title" | "description" | "publishedOn" | "body"]: string | null;
};

/** The draft or the published version of an article. The CMS only shows a draft for the token that its panel made. */
export const getPreview = (documentId: string, status: "draft" | "published", token: string) =>
  readCms<PreviewArticle>(
    `articles/${encodeURIComponent(documentId)}`,
    { status },
    { cache: "no-store", headers: { "x-preview-token": token } },
  );

/** Uploads are served through the site (see next.config.ts), so the CMS itself does not have to be public. */
export const uploadUrl = (url: string) => BASE_PATH + new URL(url, CMS_URL).pathname;
