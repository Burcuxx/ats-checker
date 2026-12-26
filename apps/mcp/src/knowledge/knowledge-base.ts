import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite-pgvector";
import type { Chunk } from "./chunks";
import type { Embed } from "./embedder";

export type KnowledgeBase = {
  /** The chunks closest in meaning, best first. Always finds something, even for a question they do not answer. */
  search: (query: string, limit: number) => Promise<Chunk[]>;
  close: () => Promise<void>;
};

/** The topic is part of the vector: "Sales" alone does not say that the section is about CV bullets. */
const embeddedText = ({ topic, title, text }: Chunk) => `${topic}: ${title}\n${text}`;

/** pgvector reads a vector as "[1,2,3]". */
const toVector = (values: number[]) => JSON.stringify(values);

/**
 * Embeds the chunks and stores them in Postgres with pgvector. PGlite runs Postgres inside this process,
 * so nothing has to be installed; the same SQL works on a Postgres server.
 */
export async function createKnowledgeBase(chunks: Chunk[], embed: Embed): Promise<KnowledgeBase> {
  // The title gets a vector of its own: it says what the section is about more clearly than the long text
  const titleEmbeddings = await embed("passage", chunks.map(({ title }) => title));
  const embeddings = await embed("passage", chunks.map(embeddedText));
  const vectorType = `vector(${embeddings[0].length})`;

  const db = await PGlite.create({ extensions: { vector } });
  await db.exec(`
    CREATE EXTENSION vector;
    CREATE TABLE chunks (
      id text PRIMARY KEY,
      topic text NOT NULL,
      title text NOT NULL,
      text text NOT NULL,
      title_embedding ${vectorType} NOT NULL,
      embedding ${vectorType} NOT NULL
    );
  `);
  await db.transaction(async (transaction) => {
    for (const [index, { id, topic, title, text }] of chunks.entries()) {
      await transaction.query("INSERT INTO chunks VALUES ($1, $2, $3, $4, $5, $6)", [
        id,
        topic,
        title,
        text,
        toVector(titleEmbeddings[index]),
        toVector(embeddings[index]),
      ]);
    }
  });

  return {
    async search(query, limit) {
      const [embedding] = await embed("query", [query]);
      // Compares every row, which is exact and instant for a few hundred chunks. Thousands would need an index.
      const { rows } = await db.query<Chunk>(
        // <=> is the cosine distance
        `SELECT id, topic, title, text FROM chunks
         ORDER BY (title_embedding <=> $1) + (embedding <=> $1) LIMIT $2`,
        [toVector(embedding), limit],
      );
      return rows;
    },
    close: () => db.close(),
  };
}
