import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keeps Next from treating the Termux home directory as the workspace root.
  outputFileTracingRoot: process.cwd(),
};

export default nextConfig;
