import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Covers / pages are hot-linked straight from the source CDN, we do not
    // run them through next/image (no optimisation server needed).
    unoptimized: true,
  },
};

export default nextConfig;
