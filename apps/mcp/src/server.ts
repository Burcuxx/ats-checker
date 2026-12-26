import { McpServer } from "@modelcontextprotocol/server";
import { version } from "../package.json";
import { describeCv, reviewBullets } from "./analysis";
import type { KnowledgeBase } from "./knowledge";
import {
  analyzeCvInput,
  analyzeCvOutput,
  checkBulletsInput,
  checkBulletsOutput,
  searchGuidelinesInput,
  searchGuidelinesOutput,
} from "./schemas";

/** The tools only read and compute: they store nothing, change nothing and connect to nothing. */
const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

export function createServer(getKnowledgeBase: () => Promise<KnowledgeBase>): McpServer {
  const server = new McpServer({ name: "ats-checker", version });

  server.registerTool(
    "analyze_cv",
    {
      title: "Analyze a CV",
      description:
        "Scores a CV on how well applicant tracking systems (ATS) can read it and how strong its content is, and lists what to improve. With a job ad, it also compares skills and requirements, and the skills count toward the score. Works on plain text, so it cannot see columns, tables or images in the original file. Made for CVs in English.",
      inputSchema: analyzeCvInput,
      outputSchema: analyzeCvOutput,
      annotations,
    },
    (input) => ({ structuredContent: describeCv(input) }),
  );

  server.registerTool(
    "check_bullets",
    {
      title: "Check CV bullets",
      description:
        "Finds what makes CV bullets weak: no number, no action verb, a weak phrase, or a poor length. Use it to check rewritten bullets. It is made for English, judges the wording only and cannot tell whether a claim is true, so never add a number or an achievement that the person did not give you.",
      inputSchema: checkBulletsInput,
      outputSchema: checkBulletsOutput,
      annotations,
    },
    (input) => ({ structuredContent: reviewBullets(input) }),
  );

  server.registerTool(
    "search_guidelines",
    {
      title: "Search the CV guidelines",
      description:
        "Finds advice on writing a CV: strong bullets with examples for many jobs, tailoring to a job ad, layout and file format. Search here before you rewrite a bullet or answer a question about CVs. It always returns the closest sections, so ignore the ones that do not fit. Placeholders such as [number] in the examples stand for facts that only the person can give.",
      inputSchema: searchGuidelinesInput,
      outputSchema: searchGuidelinesOutput,
      annotations,
    },
    async ({ query, limit }) => {
      const knowledgeBase = await getKnowledgeBase();
      return { structuredContent: { guidelines: await knowledgeBase.search(query, limit) } };
    },
  );

  return server;
}
