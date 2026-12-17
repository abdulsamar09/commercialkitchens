import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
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
