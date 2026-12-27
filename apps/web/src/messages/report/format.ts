const LOCALE = "en";

export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

export const formatDecimal = (value: number) =>
  value.toLocaleString(LOCALE, { maximumFractionDigits: 2 });

/** 64 → "64%" */
export const formatPercent = (value: number) =>
  (value / 100).toLocaleString(LOCALE, { style: "percent" });

export function formatFileSize(megabytes: number): string {
  const kilobytes = Math.round(megabytes * 1024);
  return kilobytes < 1024 ? `${Math.max(1, kilobytes)} KB` : `${formatDecimal(megabytes)} MB`;
}

/** "December 23, 2026" */
export const formatDate = (date: Date) => date.toLocaleDateString(LOCALE, { dateStyle: "long" });

/** "Ada_CV.pdf" → "Ada_CV - ATS report December 23, 2026" */
export const reportFileName = (title: string, date: string, cvName?: string) =>
  `${cvName ? `${cvName.replace(/\.[^.]+$/, "")} - ` : ""}${title} ${date}`;

const MAX_LISTED = 5;

/** "React, Docker, SQL +4" */
export function shortList(items: string[]): string {
  const hidden = items.length - MAX_LISTED;
  return items.slice(0, MAX_LISTED).join(", ") + (hidden > 0 ? ` +${hidden}` : "");
}
