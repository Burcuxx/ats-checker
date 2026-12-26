import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { splitIntoChunks, type Chunk } from "./chunks";
import { createLocalEmbedder } from "./embedder";
import { createKnowledgeBase, type KnowledgeBase } from "./knowledge-base";

export type { KnowledgeBase };

export async function readChunks(directory: string): Promise<Chunk[]> {
  const fileNames = (await readdir(directory)).filter((name) => name.endsWith(".md")).sort();
  const files = await Promise.all(
    fileNames.map(async (name) => splitIntoChunks(name, await readFile(join(directory, name), "utf8"))),
  );
  return files.flat();
}

/** @param packageDirectory the folder that contains knowledge/ and the downloaded model */
export async function openKnowledgeBase(packageDirectory: string): Promise<KnowledgeBase> {
  const [chunks, embed] = await Promise.all([
    readChunks(join(packageDirectory, "knowledge")),
    createLocalEmbedder(modelDirectoryOf(packageDirectory)),
  ]);
  return createKnowledgeBase(chunks, embed);
}

export const modelDirectoryOf = (packageDirectory: string) => join(packageDirectory, ".models");
