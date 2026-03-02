/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { 
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'luxor-barber.s3.sa-east-1.amazonaws.com',
      },
    ],
  },
  webpack: (config, { dev, isServer }) => {
    // Disable the webpack cache
    config.cache = false;
    return config;
  },
};

module.exports = nextConfig;