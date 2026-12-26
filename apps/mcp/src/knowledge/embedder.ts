import { join } from "node:path";
import type { FeatureExtractionPipeline } from "@huggingface/transformers";

/** Turns texts into vectors. The model was trained to tell questions from the passages that answer them. */
export type Embed = (kind: "query" | "passage", texts: string[]) => Promise<number[][]>;

/** Small enough to run on any computer. */
const MODEL = "Xenova/multilingual-e5-small";
/** Fixed, so that the model never changes without notice. */
const REVISION = "761b726dd34fb83930e26aab4e9ac3899aa1fa78";

type ModelOptions = { modelDirectory: string; allowDownload?: boolean };

export async function loadModel({ modelDirectory, allowDownload = false }: ModelOptions): Promise<FeatureExtractionPipeline> {
  // Loaded only when needed: the library takes a moment to start
  const { pipeline } = await import("@huggingface/transformers");
  if (allowDownload) {
    return pipeline("feature-extraction", MODEL, { revision: REVISION, dtype: "q8", cache_dir: modelDirectory });
  }
  // By name, the library asks huggingface.co for the list of files even with local_files_only. By folder, it does not.
  return pipeline("feature-extraction", join(modelDirectory, MODEL, REVISION), { dtype: "q8", local_files_only: true });
}

/** Runs the model on this computer, so no text is sent anywhere. */
export async function createLocalEmbedder(modelDirectory: string): Promise<Embed> {
  const model = await loadModel({ modelDirectory }).catch((cause) => {
    throw new Error(
      'The search model is missing or damaged. Delete apps/mcp/.models if it exists, then run "npm run download-model" in apps/mcp.',
      { cause },
    );
  });
  return async (kind, texts) => {
    const vectors = await model(
      texts.map((text) => `${kind}: ${text}`),
      { pooling: "mean", normalize: true },
    );
    return vectors.tolist();
  };
}
