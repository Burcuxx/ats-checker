import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { judgeBullet } from "@/lib/analyzer/bullets";
import { CHECK_QUESTIONS, TUNING_QUESTIONS } from "../../eval/questions";
import { modelDirectoryOf, readChunks } from ".";
import { splitIntoChunks, type Chunk } from "./chunks";
import { createLocalEmbedder, type Embed } from "./embedder";
import { createKnowledgeBase, type KnowledgeBase } from "./knowledge-base";

it("splits a file at its headings", () => {
  const markdown = "# Layout\n\n## Use a single column\n\nFirst.\n\nSecond.\n\n## Dates & places\n\nThird.\n";
  expect(splitIntoChunks("layout.md", markdown)).toEqual([
    { id: "layout/use-a-single-column", topic: "Layout", title: "Use a single column", text: "First.\n\nSecond." },
    { id: "layout/dates-places", topic: "Layout", title: "Dates & places", text: "Third." },
  ]);
});

describe("the guidelines", () => {
  let chunks: Chunk[];
  beforeAll(async () => {
    chunks = await readChunks(fileURLToPath(new URL("../../knowledge", import.meta.url)));
  });

  it("have a topic, a title and a text each", () => {
    expect(chunks.length).toBeGreaterThan(0);
    for (const chunk of chunks) expect(Object.values(chunk)).not.toContain("");
  });

  it("are short enough for the search model, which ignores everything after 512 tokens", () => {
    for (const { id, text } of chunks) expect(text.split(/\s+/).length, id).toBeLessThan(250);
  });

  it("only show examples that check_bullets accepts too", () => {
    const examples = chunks.flatMap(({ text }) => [...text.matchAll(/Strong: "([^"]+)"/g)].map(([, example]) => example));
    expect(examples.length).toBeGreaterThan(10);
    for (const example of examples) expect(judgeBullet(example.replace(/\[[^\]]+\]/g, "10")), example).toEqual([]);
  });

  it("contain every answer that the evaluation expects", () => {
    const ids = chunks.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    const answers = [...TUNING_QUESTIONS, ...CHECK_QUESTIONS].flatMap(({ answers }) => answers);
    expect(ids).toEqual(expect.arrayContaining(answers));
  });
});

describe("the knowledge base", () => {
  const WORDS = ["column", "photo", "salary"];
  /** Stands in for the real model: counts a few words. */
  const embed: Embed = async (_, texts) =>
    texts.map((text) => WORDS.map((word) => text.toLowerCase().split(word).length - 1 + 0.01));

  const chunk = (id: string, text: string): Chunk => ({ id, topic: "Topic", title: "Title", text });
  const CHUNKS = [chunk("photo", "A photo is optional."), chunk("column", "It's best to use one column."), chunk("both", "Column, photo.")];

  let knowledgeBase: KnowledgeBase;
  beforeAll(async () => {
    knowledgeBase = await createKnowledgeBase(CHUNKS, embed);
  });
  afterAll(() => knowledgeBase.close());

  it("returns the closest chunks first", async () => {
    const results = await knowledgeBase.search("Which column?", 2);
    expect(results.map(({ id }) => id)).toEqual(["column", "both"]);
    expect(results[0]).toEqual(CHUNKS[1]);
  });
});

describe("the search model", () => {
  const modelDirectory = modelDirectoryOf(fileURLToPath(new URL("../..", import.meta.url)));
  afterEach(() => vi.unstubAllGlobals());

  // The model is not in the repository
  it.skipIf(!existsSync(modelDirectory))("works without the network", { timeout: 20_000 }, async () => {
    const fetch = vi.fn().mockRejectedValue(new Error("offline"));
    vi.stubGlobal("fetch", fetch);

    const embed = await createLocalEmbedder(modelDirectory);
    const [vector] = await embed("query", ["Are two columns ok?"]);
    expect(vector).toHaveLength(384);
    expect(fetch).not.toHaveBeenCalled();
  });
});
