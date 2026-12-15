import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  outputFileTracingRoot: __dirname,
  async rewrites() {
    return [{ source: "/", destination: "/celtics" }];
  },
};

export default config;
