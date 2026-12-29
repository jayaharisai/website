import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // plain static files, so GitHub Pages can host them
  output: "export",
  // GitHub Pages serves the site under /<repository>; the deploy workflow passes that in
  basePath: process.env.PAGES_BASE_PATH || "",
  // there is no image server on a static host, so the photo ships pre-sized
  images: { unoptimized: true },
  // lets phones on the same Wi-Fi use the dev server
  allowedDevOrigins: ["192.168.*.*"],
};

export default nextConfig;
