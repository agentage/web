import type { NextConfig } from 'next';

// Static export: the pages part serves out/ (scripts/export-site.mjs) and answers the redirects.
const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: 'export',
  images: { loader: 'custom', loaderFile: './image-loader.ts' },
  turbopack: { root: process.cwd() },
};

export default nextConfig;
