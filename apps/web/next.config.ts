import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@rising-life/data", "@rising-life/types"],
};

export default nextConfig;
