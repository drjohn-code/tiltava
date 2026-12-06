import { NextResponse, type NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

// Rewrites localized pathnames (e.g. /lt/paslaugos → /lt/services). It never
// redirects by language: localeDetection is off. `/` → `/lt` is a permanent
// redirect in next.config.ts.
const intl = createMiddleware(routing);

const LOCALE_PATH = /^\/(lt|en)(\/|$)/;
const FILE = /\.[a-z0-9]+$/i;
/** A path under /lt with no page: Next.js answers it with the prerendered 404. */
const UNMATCHED = '/lt/__not-found';

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (LOCALE_PATH.test(pathname)) return intl(request);
  // Files from public/ (favicons, brand, GPU benchmarks), robots.txt, sitemap.xml, /og/….
  if (FILE.test(pathname)) return NextResponse.next();
  // Any other first segment would match app/[locale] as a "locale" and be
  // rendered as a notFound() shell that needs JavaScript (Next 16.5). Rewrite
  // it (no redirect: the address stays) to a path with no page, so the visitor
  // gets the server-rendered app/global-not-found.tsx with a 404 status.
  return NextResponse.rewrite(new URL(UNMATCHED, request.url));
}

export const config = {
  matcher: ['/((?!_next/|api/).*)'],
};
