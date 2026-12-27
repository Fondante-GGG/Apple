import type { NextConfig } from 'next';

const backend = process.env.BACKEND_URL ?? 'http://127.0.0.1:8100';

const config: NextConfig = {
  output: process.env.NEXT_STANDALONE ? 'standalone' : undefined,
  poweredByHeader: false,
  turbopack: { root: __dirname },
  images: { deviceSizes: [640, 828, 1200], formats: ['image/webp'] },
  rewrites: async () => [{ source: '/media/:path*', destination: `${backend}/media/:path*` }],
  headers: async () => [{
    source: '/:path*',
    headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    ],
  }],
};
export default config;
