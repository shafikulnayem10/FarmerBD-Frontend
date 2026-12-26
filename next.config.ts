import type { NextConfig } from "next";

// The browser calls /api on this app and Next.js forwards it to the backend,
// so there is no CORS problem.
const backendUrl = process.env.BACKEND_URL || "https://farmerbd-backend.onrender.com";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      // Tailwind CSS v4 processes our .css files.
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  experimental: {
    // The free Render backend can take about a minute to wake up.
    proxyTimeout: 120_000,
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${backendUrl}/api/:path*` }];
  },
};

export default nextConfig;