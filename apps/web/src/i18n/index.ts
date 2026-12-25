import { en, type Messages } from "./en";
import { tr } from "./tr";

export type { Messages };
export const LOCALES = ["en", "tr"] as const;
export type Locale = (typeof LOCALES)[number];

/** Each language in its own words. */
export const LOCALE_NAMES: Record<Locale, string> = { en: "English", tr: "Türkçe" };

export const MESSAGES: Record<Locale, Messages> = { en, tr };

export const LOCALE_PATHS: Record<Locale, string> = { en: "/", tr: "/tr/" };
