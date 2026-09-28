import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 90 is used for the case-study UI screenshots, where small text needs to stay crisp.
  images: { qualities: [75, 90] },
  // The Doherty route reads this file at runtime; make sure it ships with the function.
  outputFileTracingIncludes: {
    "/api/doherty": ["./src/content/doherty-context.md"],
  },
};

export default nextConfig;
