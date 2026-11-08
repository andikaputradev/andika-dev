import type { NextConfig } from 'next';

const indexingEnabled = process.env.SITE_INDEXING === 'enabled';

const noindexHeader = { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' };

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  ...(indexingEnabled ? [] : [noindexHeader]),
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  typedRoutes: true,
  outputFileTracingIncludes: {
    '/design': ['./src/styles/tokens.css', './src/styles/motion.css', './src/assets/fonts/*.woff2'],
  },
  images: { remotePatterns: [] },
  headers() {
    return Promise.resolve([
      { source: '/:path*', headers: securityHeaders },
      ...(indexingEnabled ? [{ source: '/design/:path*', headers: [noindexHeader] }] : []),
    ]);
  },
};

export default nextConfig;
