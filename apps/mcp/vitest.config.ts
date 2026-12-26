import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // The analyzer lives in the web app and is shared from there
  resolve: { alias: { "@": fileURLToPath(new URL("../web/src", import.meta.url)) } },
});
