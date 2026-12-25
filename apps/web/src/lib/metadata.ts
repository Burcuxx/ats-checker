import type { Metadata } from "next";
import { LOCALE_PATHS, MESSAGES, type Locale } from "@/i18n";

const SITE_URL = "https://burcuxx.github.io/ats-checker";

const urlOf = (locale: Locale) => SITE_URL + LOCALE_PATHS[locale];

export function homeMetadata(locale: Locale): Metadata {
  const { title, description } = MESSAGES[locale].meta;
  return {
    title,
    description,
    alternates: {
      canonical: urlOf(locale),
      languages: { en: urlOf("en"), tr: urlOf("tr"), "x-default": urlOf("en") },
    },
  };
}
