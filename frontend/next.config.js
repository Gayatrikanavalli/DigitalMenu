/** @type {import('next').NextConfig} */

const path = require('path');

const nextConfig = {
  reactStrictMode: true,

  // Allow Next.js to access shared source files outside frontend/
  outputFileTracingRoot: path.join(__dirname, '../'),

  images: {
    unoptimized: true,
  },

  env: {
    FRONTEND_PUBLIC_URL:
      process.env.FRONTEND_PUBLIC_URL || '',

    NEXT_PUBLIC_FRONTEND_PUBLIC_URL:
      process.env.FRONTEND_PUBLIC_URL ||
      process.env.NEXT_PUBLIC_FRONTEND_PUBLIC_URL ||
      '',

    NEXT_PUBLIC_API_URL:
      process.env.NEXT_PUBLIC_API_URL ||
      'https://digital-menu-la22.onrender.com/api',
  },

  webpack: (config, { dev }) => {
    if (!dev) {
      // Work around stale/incorrect module concatenation observed for the
      // dynamically imported ../../src/App graph: emitted client chunk kept old
      // HomePage implementation despite correct resolved source.
      config.optimization = config.optimization || {};
      config.optimization.concatenateModules = false;
    }
    return config;
  },

  async rewrites() {
    return [
      {
        source: '/src/assets/images/:path*',
        destination: '/assets/images/:path*',
      },
      {
        source: '/api/:path*',
        destination: `${
          process.env.BACKEND_INTERNAL_URL ||
          'https://digital-menu-la22.onrender.com'
        }/api/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;