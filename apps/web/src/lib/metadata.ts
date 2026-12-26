import type { Metadata } from "next";

export const SITE_URL = "https://burcuxx.github.io/ats-checker";
export const SITE_NAME = "ATS Checker";

type PageText = { title: string; description: string };

/** @param path the page's address inside the site, with a slash at both ends */
export function pageMetadata(path: string, { title, description }: PageText): Metadata {
  const url = SITE_URL + path;
  const image = {
    url: `${SITE_URL}/og-image.png`,
    width: 1200,
    height: 630,
    alt: "ATS CV Checker: score, fixes and keyword match for your CV",
  };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", url, title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
