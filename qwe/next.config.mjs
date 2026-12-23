/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  output: 'standalone',
  outputFileTracingRoot: process.cwd(),
};

export default nextConfig;
