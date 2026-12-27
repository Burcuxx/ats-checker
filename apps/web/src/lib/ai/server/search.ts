import type { Embed } from "./embedder";

/** Finds the passages closest in meaning to each query, best first. */
export type Search = (queries: string[], limit: number) => Promise<string[][]>;

/** The vectors have length 1, so their dot product is the cosine similarity. */
const similarity = (a: number[], b: number[]) => a.reduce((sum, value, index) => sum + value * b[index], 0);

/** Compares every pair, which is instant for a few hundred passages and needs no vector database. */
export async function createSearch(embed: Embed, passages: string[]): Promise<Search> {
  const vectors = passages.length ? await embed("passage", passages) : [];

  return async (queries, limit) => {
    if (!queries.length || !passages.length) return queries.map(() => []);
    return (await embed("query", queries)).map((query) =>
      passages
        .map((passage, index) => ({ passage, score: similarity(query, vectors[index]) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map(({ passage }) => passage),
    );
  };
}
