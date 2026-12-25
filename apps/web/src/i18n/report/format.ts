import type { Locale } from "..";

export const formatDecimal = (value: number, locale: Locale) =>
  value.toLocaleString(locale, { maximumFractionDigits: 2 });

/** 64 → "64%" in English, "%64" in Turkish. */
export const formatPercent = (value: number, locale: Locale) =>
  (value / 100).toLocaleString(locale, { style: "percent" });

export function formatFileSize(megabytes: number, locale: Locale): string {
  const kilobytes = Math.round(megabytes * 1024);
  return kilobytes < 1024 ? `${Math.max(1, kilobytes)} KB` : `${formatDecimal(megabytes, locale)} MB`;
}

/** "December 23, 2026" in English, "23 Aralık 2026" in Turkish. */
export const formatDate = (date: Date, locale: Locale) => date.toLocaleDateString(locale, { dateStyle: "long" });

/** "Ada_CV.pdf" → "Ada_CV - ATS report December 23, 2026" */
export const reportFileName = (title: string, date: string, cvName?: string) =>
  `${cvName ? `${cvName.replace(/\.[^.]+$/, "")} - ` : ""}${title} ${date}`;

const MAX_LISTED = 5;

/** "React, Docker, SQL +4" */
export function shortList(items: string[]): string {
  const hidden = items.length - MAX_LISTED;
  return items.slice(0, MAX_LISTED).join(", ") + (hidden > 0 ? ` +${hidden}` : "");
}
