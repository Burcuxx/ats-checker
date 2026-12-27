import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const GUIDE_FOLDER = join(process.cwd(), "content/writing-guide");

/** The sections of our own writing guide. Each covers one question, so it can be used without the others. */
export async function readWritingGuide(): Promise<string[]> {
  const files = (await readdir(GUIDE_FOLDER)).filter((name) => name.endsWith(".md")).sort();
  const texts = await Promise.all(files.map((name) => readFile(join(GUIDE_FOLDER, name), "utf8")));

  return texts.flatMap((markdown) => {
    const [intro, ...sections] = markdown.split(/^## /m);
    const topic = intro.replace(/^# /, "").trim();
    // The topic says what a title such as "Sales" is about
    return sections.map((section) => `${topic}: ${section.trim()}`);
  });
}
