// Downloads the search model of the AI tools (about 130 MB) to .models/, which is not in git.
import { pipeline } from "@huggingface/transformers";

// The same model and revision as in src/lib/ai/server/embedder.ts
await pipeline("feature-extraction", "Xenova/multilingual-e5-small", {
  revision: "761b726dd34fb83930e26aab4e9ac3899aa1fa78",
  dtype: "q8",
  cache_dir: ".models",
});
console.log("The search model is ready.");
