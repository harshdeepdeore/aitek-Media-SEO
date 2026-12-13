import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The old duplicate performance marketing address.
  async redirects() {
    return [{ source: "/services/marketing", destination: "/services/performance-marketing", permanent: true }];
  },
  images: {
    domains: ["images.unsplash.com", "media.istockphoto.com", "i.pravatar.cc"],
  },
  // Add this block to ignore ESLint errors during build
  eslint: {
    ignoreDuringBuilds: true,
  },
  
  // (Optional) If you also want to ignore TypeScript errors
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
