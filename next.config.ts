import type { NextConfig } from "next";

const backendUrl = process.env.BACKEND_URL || "https://farmerbd-backend.onrender.com";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
     
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  experimental: {
    
    proxyTimeout: 120_000,
  },
  async rewrites() {
    
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [{ source: "/api/:path*", destination: `${backendUrl}/api/:path*` }],
    };
  },
};

export default nextConfig;