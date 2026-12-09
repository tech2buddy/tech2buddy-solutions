import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // 90 is used for the full-screen store photo, so it stays crisp
  // AVIF first (much smaller photos), WebP as the fallback; optimized images cached for a month
  images: { qualities: [75, 90], formats: ["image/avif", "image/webp"], minimumCacheTTL: 2678400 },
  partialPrefetching: true,
  // the E-commerce page used to live at /stores (and briefly /commerce)
  async redirects() {
    return [
      { source: "/stores", destination: "/e-commerce", permanent: true },
      { source: "/commerce", destination: "/e-commerce", permanent: true },
    ];
  },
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
