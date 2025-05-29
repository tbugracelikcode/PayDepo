import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
       {
      protocol: 'https',
      hostname: 'localhost',
      port: '44336',
      pathname: '/global/images/products/**',
    },
      {
        protocol: 'https',
        hostname: 'paydepo.com.tr',
        pathname: '/global/images/products/**',
      },
    ],
     unoptimized: process.env.NODE_ENV === 'development',
  },
};

export default nextConfig;

