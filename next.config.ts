import type { NextConfig } from "next";

const backendInternalUrl = (process.env.BACKEND_INTERNAL_URL || "").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    if (!backendInternalUrl) return [];
    return [
      {
        source: "/proxy-api/:path*",
        destination: `${backendInternalUrl}/:path*`,
      },
    ];
  },
};

export default nextConfig;
