import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The copywriting agent reads its style guide and themes from /editorial at runtime.
  outputFileTracingIncludes: {
    "/api/agent/draft": ["./editorial/**/*"],
  },
};

export default nextConfig;
