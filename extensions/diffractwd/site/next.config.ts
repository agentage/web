import type { NextConfig } from 'next';

// Static export: the pages part serves out/ (scripts/export-site.mjs); its redirects are in src/pages.
const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: 'export',
  images: { unoptimized: true },
  // Built from site/ (scripts/export-site.mjs sets the cwd); the lockfile above is the extension's.
  turbopack: { root: process.cwd() },
};

export default nextConfig;
