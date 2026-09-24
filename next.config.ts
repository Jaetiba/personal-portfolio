import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Doherty route reads this file at runtime; make sure it ships with the function.
  outputFileTracingIncludes: {
    "/api/doherty": ["./src/content/doherty-context.md"],
  },
};

export default nextConfig;
