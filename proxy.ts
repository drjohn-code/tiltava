import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

// Rewrites localized pathnames (e.g. /lt/paslaugos → /lt/services). It never
// redirects by language: localeDetection is off. `/` → `/lt` is a permanent
// redirect in next.config.ts, and unprefixed paths are not matched (they 404).
export default createMiddleware(routing);

export const config = {
  matcher: ['/(lt|en)', '/(lt|en)/:path*'],
};
