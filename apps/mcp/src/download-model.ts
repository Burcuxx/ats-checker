import { fileURLToPath } from "node:url";
import { modelDirectoryOf } from "./knowledge";
import { loadModel } from "./knowledge/embedder";

const modelDirectory = modelDirectoryOf(fileURLToPath(new URL("..", import.meta.url)));
const model = await loadModel({ modelDirectory, allowDownload: true });
await model.dispose();
console.log(`The search model is ready in ${modelDirectory}`);
