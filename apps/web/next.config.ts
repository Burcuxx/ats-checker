import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import { BASE_PATH } from "./src/lib/site";

const CMS_URL = process.env.CMS_URL ?? "http://localhost:1337";
const PAGE_EXTENSIONS = ["tsx", "ts"];

/**
 * GitHub Pages only serves static files, so `npm run build` exports the site to out/ without the parts that need a
 * server. Those files end in .server.ts or .server.tsx: the AI tools and the blog. They run with `npm run dev`, and in
 * a build with WITH_SERVER=true.
 */
export default function nextConfig(phase: string): NextConfig {
  const withServer = phase === PHASE_DEVELOPMENT_SERVER || process.env.WITH_SERVER === "true";

  return {
    ...(withServer
      ? {
          // Images of the blog, so that Strapi itself does not have to be public
          rewrites: async () => [{ source: "/uploads/:path*", destination: `${CMS_URL}/uploads/:path*` }],
          // next/image makes the sizes and formats that each browser needs, but only of these pictures
          images: { localPatterns: [{ pathname: `${BASE_PATH}/uploads/**`, search: "" }] },
        }
      : { output: "export", images: { unoptimized: true } }),
    pageExtensions: withServer ? ["server.tsx", "server.ts", ...PAGE_EXTENSIONS] : PAGE_EXTENSIONS,
    env: { WITH_SERVER: String(withServer) },
    basePath: BASE_PATH,
    trailingSlash: true,
    // LangGraph loads optional packages that are not installed, which stops the bundler but not Node
    serverExternalPackages: ["@langchain/langgraph", "@langchain/core"],
  };
}
