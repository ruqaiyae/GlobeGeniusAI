import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Allow next/image to show photos served by Unsplash.
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
};

export default nextConfig;
