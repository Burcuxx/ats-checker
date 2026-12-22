import mammoth from "mammoth";
import { countMatches } from "@/lib/analyzer/text";

export async function readDocx(arrayBuffer: ArrayBuffer) {
  const [text, html] = await Promise.all([
    mammoth.extractRawText({ arrayBuffer }),
    mammoth.convertToHtml({ arrayBuffer }),
  ]);
  return {
    text: text.value,
    imageCount: countMatches(html.value, /<img/g),
    tableCount: countMatches(html.value, /<table/g),
  };
}
