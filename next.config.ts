import type { NextConfig } from 'next';
import { indexingOpen } from './src/config/indexing';
import { buildCsp } from './src/lib/security/csp';
import { deliveryWidths } from './src/lib/media/transformations';

const indexingEnabled = indexingOpen({
  SITE_INDEXING: process.env.SITE_INDEXING,
  VERCEL_ENV: process.env.VERCEL_ENV,
});
const indexNowKey = /^[A-Za-z0-9-]{8,128}$/.exec(process.env.INDEXNOW_KEY ?? '')?.[0];

const noindexHeader = { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' };

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  ...(indexingEnabled ? [] : [noindexHeader]),
];

const publicHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  {
    key: 'Content-Security-Policy',
    value: buildCsp({
      variant: 'public',
      development: process.env.NODE_ENV === 'development',
      secure: process.env.SITE_URL?.startsWith('https://') ?? false,
    }),
  },
];

const STATIC_CSP_SOURCE = '/((?!admin$|admin/|kontak$).*)';

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  typedRoutes: true,
  outputFileTracingIncludes: {
    '/design': ['./src/styles/tokens.css', './src/styles/motion.css', './src/assets/fonts/*.woff2'],
  },
  images: {
    remotePatterns: [],
    deviceSizes: deliveryWidths.filter((width) => width > 320),
    imageSizes: [320],
  },
  experimental: { serverActions: { bodySizeLimit: '2mb' } },
  serverExternalPackages: ['cloudinary', 'pino'],
  redirects() {
    return Promise.resolve([
      { source: '/blog/halaman/1', destination: '/blog', permanent: true },
      {
        source: '/blog/:kind(kategori|tag)/:slug/halaman/1',
        destination: '/blog/:kind/:slug',
        permanent: true,
      },
    ]);
  },
  rewrites() {
    return Promise.resolve({
      beforeFiles: [
        {
          source: '/portofolio',
          has: [{ type: 'query', key: 'layanan', value: '(?<layanan>[a-z0-9-]{1,100})' }],
          destination: '/portofolio/saring/:layanan',
        },
        ...(indexNowKey === undefined
          ? []
          : [{ source: `/${indexNowKey}.txt`, destination: '/api/indexnow-key' }]),
      ],
      afterFiles: [],
      fallback: [],
    });
  },
  headers() {
    return Promise.resolve([
      { source: '/:path*', headers: securityHeaders },
      { source: STATIC_CSP_SOURCE, headers: publicHeaders },
      ...(indexingEnabled ? [{ source: '/design/:path*', headers: [noindexHeader] }] : []),
    ]);
  },
};

export default nextConfig;
