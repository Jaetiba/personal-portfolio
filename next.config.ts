import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 90 is used for the case-study UI screenshots, where small text needs to stay crisp.
  images: { qualities: [75, 90] },
  // /resume.pdf serves the current PDF until public/resume.pdf exists; rewrites
  // run after static files, so dropping in the new file takes over automatically.
  async rewrites() {
    return [{ source: "/resume.pdf", destination: "/Nifemi_Adetiba_CV.pdf" }];
  },
  // The PDF's old name, so links already shared keep working.
  async redirects() {
    return [{ source: "/Nifemi_Adetiba_Resume.pdf", destination: "/Nifemi_Adetiba_CV.pdf", permanent: true }];
  },
  // The Doherty route reads this file at runtime; make sure it ships with the function.
  outputFileTracingIncludes: {
    "/api/doherty": ["./src/content/doherty-context.md"],
  },
};

export default nextConfig;
