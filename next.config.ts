import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.PANTRIP_STANDALONE === "1" ? { output: "standalone" } : {}),
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
