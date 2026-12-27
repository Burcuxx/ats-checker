import { join } from "node:path";
import type { FeatureExtractionPipeline } from "@huggingface/transformers";

/** Turns texts into vectors. The model was trained to tell questions from the passages that answer them. */
export type Embed = (kind: "query" | "passage", texts: string[]) => Promise<number[][]>;

/** Small enough to run on any server. scripts/download-model.mjs downloads the same model and revision. */
const MODEL_PATH = "Xenova/multilingual-e5-small/761b726dd34fb83930e26aab4e9ac3899aa1fa78";

let model: Promise<FeatureExtractionPipeline> | null = null;

async function loadModel(): Promise<FeatureExtractionPipeline> {
  const { pipeline } = await import("@huggingface/transformers");
  // By folder, because the library asks huggingface.co for a list of files when it gets a name
  const path = join(process.cwd(), ".models", MODEL_PATH);
  return pipeline("feature-extraction", path, { dtype: "q8", local_files_only: true });
}

/** Runs the model on this computer, so the text is not sent anywhere. */
export const embedLocally: Embed = async (kind, texts) => {
  model ??= loadModel().catch((cause) => {
    model = null; // The next request tries again
    throw new Error('The search model is missing. Run "npm run download-model" in apps/web.', { cause });
  });
  const vectors = await (await model)(
    texts.map((text) => `${kind}: ${text}`),
    { pooling: "mean", normalize: true },
  );
  return vectors.tolist();
};
