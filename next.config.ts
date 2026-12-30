import type { NextConfig } from "next";
import { isIndexable } from "./src/site";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Preview deployments must not be indexed, files and images included, not only the HTML pages.
  async headers() {
    if (isIndexable()) return [];
    return [
      {
        source: "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
};

export default nextConfig;
