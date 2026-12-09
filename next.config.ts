import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  // The old admin (/admin/live and its helpers) was removed; old links land on the new dashboard.
  async redirects() {
    return ['/admin/live', '/admin/live/:path*', '/admin/catalog', '/admin/catalog/:path*', '/admin/preview', '/admin/preview/:path*']
      .map(source => ({ source, destination: '/admin', permanent: false }));
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
