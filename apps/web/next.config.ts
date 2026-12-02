import path from "node:path";
import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: [
    "@portfolio/api-client",
    "@portfolio/contracts",
    "@portfolio/ui",
    "@portfolio/utils",
  ],
  experimental: {
    serverActions: {
      bodySizeLimit: "8mb",
    },
  },
  turbopack: {
    root: path.resolve(process.cwd(), "../.."),
  },
};

export default config;
