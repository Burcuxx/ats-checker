import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // Tests run in Node but must use the same mammoth build as the browser.
      mammoth: fileURLToPath(new URL("./node_modules/mammoth/mammoth.browser.js", import.meta.url)),
    },
  },
});
