export type ArticleFields = {
  title?: string | null;
  description?: string | null;
  body?: string | null;
  cover?: { alternativeText?: string | null } | null;
};

/** Code blocks, also indented in a list or without an end, and code inside a line. */
const CODE = /^[ \t]*(`{3,}|~{3,})[^`\n]*\n[\s\S]*?(?:^[ \t]*\1[`~]*[ \t\r]*$|(?![\s\S]))|`[^`\n]*`/gm;

/** What the author should look at before publishing. Strapi itself checks the required fields and their length. */
export function findProblems({ title, description, body, cover }: ArticleFields): string[] {
  const text = (body ?? '').replace(CODE, '');
  const problems: string[] = [];

  const missingSources = [title, description, text].join('\n').match(/\[source needed\]/gi)?.length ?? 0;
  if (missingSources) problems.push(`"[source needed]" is still in the article (${missingSources}×).`);

  if (/^ {0,3}#\s/m.test(text)) {
    problems.push('The text has a heading of level 1 (#). Start at level 2 (##): the title is already level 1.');
  }
  if (cover && !cover.alternativeText?.trim()) problems.push('The cover picture has no alternative text.');

  const pictures = text.match(/!\[\s*\]\(/g)?.length ?? 0;
  if (pictures) problems.push(`Pictures in the text without alternative text: ${pictures}.`);

  return problems;
}
