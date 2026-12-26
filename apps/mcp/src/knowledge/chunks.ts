/** One piece of advice: a section of a file in knowledge/. */
export type Chunk = { id: string; topic: string; title: string; text: string };

const slugOf = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Splits a Markdown file at its "##" headings. Each section covers one question, so a search result can be
 * read on its own; cutting at a fixed length would split advice in the middle.
 */
export function splitIntoChunks(fileName: string, markdown: string): Chunk[] {
  const [intro, ...sections] = markdown.split(/^## /m);
  const topic = intro.replace(/^# /, "").trim();

  return sections.map((section) => {
    const [title, ...body] = section.split("\n");
    return {
      id: `${fileName.replace(/\.md$/, "")}/${slugOf(title)}`,
      topic,
      title: title.trim(),
      text: body.join("\n").trim(),
    };
  });
}
