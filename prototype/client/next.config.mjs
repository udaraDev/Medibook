/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === 'production';

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // In production (Docker build), output static files for Nginx.
  // In development, Next.js acts as a proxy server so rewrites work.
  ...(isProd ? { output: 'export' } : {}),
  ...(!isProd ? {
    async rewrites() {
      return [
        {
          source: '/api/:path*',
          destination: 'http://localhost:5000/api/:path*',
        },
      ];
    },
  } : {}),
};

export default nextConfig;
