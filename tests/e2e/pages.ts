import type { BrowserContextOptions } from '@playwright/test';
import { locales, type Locale } from '../../lib/locales';
import { alternatesFor, liveStaticKeys, type StaticKey } from '../../lib/routes';
import { SITE_URL } from '../../lib/site';

export { SITE_URL };

export interface LivePage {
  key: StaticKey;
  locale: Locale;
  path: string;
  alternates: Partial<Record<Locale, string>>;
}

/** Every built page in every language, from the route map. */
export const LIVE_PAGES: LivePage[] = liveStaticKeys().flatMap((key) => {
  const alternates = alternatesFor({ key });
  return locales.flatMap((locale) => {
    const path = alternates[locale];
    return path ? [{ key, locale, path, alternates }] : [];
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
