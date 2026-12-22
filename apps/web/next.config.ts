import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // GitHub Pages only serves static files, so the build is exported to out/.
  output: "export",
  basePath: "/ats-checker",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
