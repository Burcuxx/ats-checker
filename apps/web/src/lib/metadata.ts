import type { Metadata } from "next";

const SITE_URL = "https://burcuxx.github.io/ats-checker";

type PageText = { title: string; description: string };

/** @param path the page's address inside the site, with a slash at both ends */
export function pageMetadata(path: string, { title, description }: PageText): Metadata {
  return { title, description, alternates: { canonical: SITE_URL + path } };
}
