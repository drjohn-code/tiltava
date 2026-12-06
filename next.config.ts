import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import { withContentCollections } from '@content-collections/next';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    // app/[locale]/layout.tsx is the root layout (it sets <html lang>), so
    // addresses outside /lt and /en get app/global-not-found.tsx.
    globalNotFound: true,
  },
  poweredByHeader: false,
  async redirects() {
    // The only automatic redirect on the site: `/` → `/lt` (the default locale).
    // Permanent (308) and never based on IP or browser language (BUILD-PROMPT §5).
    return [{ source: '/', destination: '/lt', permanent: true }];
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

// withContentCollections must wrap the outermost config.
export default withContentCollections(withNextIntl(nextConfig));
