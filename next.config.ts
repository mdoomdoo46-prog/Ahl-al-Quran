import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow client-side only rendering for the main app
  // The app is fully client-side with IndexedDB
  reactStrictMode: true,
};

export default nextConfig;
