import type { BrowserContextOptions } from '@playwright/test';
import { locales, type Locale } from '../../lib/locales';
import { alternatesFor, liveStaticKeys, type PageRef } from '../../lib/routes';
import { SITE_URL } from '../../lib/site';

export { SITE_URL };

export interface LivePage {
  key: PageRef['key'];
  locale: Locale;
  path: string;
  alternates: Partial<Record<Locale, string>>;
}

/**
 * Every built static page in every language, from the route map, plus one
 * page of each dynamic template: a service in both languages, a Canada-only
 * service (English only) and a location.
 */
const REFS: PageRef[] = [
  ...liveStaticKeys().map((key) => ({ key })),
  { key: 'service', id: 'old-house-renovation' },
  { key: 'service', id: 'laneway-garden-suites' },
  { key: 'location', id: 'lithuania' },
];

export const LIVE_PAGES: LivePage[] = REFS.flatMap((ref) => {
  const alternates = alternatesFor(ref);
  return locales.flatMap((locale) => {
    const path = alternates[locale];
    return path ? [{ key: ref.key, locale, path, alternates }] : [];
  });
});

/** Hide the client-side banners so they don't get in the way of a test. */
export const DISMISSED_BANNERS: Exclude<BrowserContextOptions['storageState'], string | undefined> =
  {
    cookies: [
      {
        name: 'tiltava_consent',
        value: encodeURIComponent(JSON.stringify({ v: 1, a: false, m: false, t: 0 })),
        domain: 'localhost',
        path: '/',
        expires: -1,
        httpOnly: false,
        secure: false,
        sameSite: 'Lax',
      },
    ],
    origins: [],
  };
