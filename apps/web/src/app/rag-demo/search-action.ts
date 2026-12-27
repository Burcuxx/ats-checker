"use server";

import { embedLocally } from "@/lib/ai/server/embedder";
import { createSearch } from "@/lib/ai/server/search";

export type Found = { requirement: string; lines: string[] }[];

const toLines = (value: FormDataEntryValue | null) => [
  ...new Set(String(value ?? "").split("\n").map((line) => line.trim()).filter(Boolean)),
];

/** The same search as in the AI tools. Nothing is sent to Claude. */
export async function searchCv(_: Found, form: FormData): Promise<Found> {
  const cvLines = toLines(form.get("cv")).filter((line) => line.split(/\s+/).length >= 3);
  const requirements = toLines(form.get("requirements")).slice(0, 8);
  if (!cvLines.length || !requirements.length) return [];
  const lines = await (await createSearch(embedLocally, cvLines))(requirements, 3);
  return requirements.map((requirement, index) => ({ requirement, lines: lines[index] }));
}
