import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Allow next/image to show photos served by Unsplash and Wikimedia.
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "*.wikimedia.org" },
    ],
  },
};

export default nextConfig;
