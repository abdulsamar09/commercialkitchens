import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  compress: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2592000,
    remotePatterns: [
      { protocol: 'https', hostname: 'omcan.com' },
      { protocol: 'https', hostname: 'www.unox.com' },
      { protocol: 'https', hostname: 'kendale.ca' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'www.nilfisk.com' },
    ],
  },
};

export default nextConfig;
