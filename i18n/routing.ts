import { defineRouting } from 'next-intl/routing';
import { defaultLocale, locales } from '@/lib/locales';
import { nextIntlPathnames } from '@/lib/routes';

export const routing = defineRouting({
  locales,
  defaultLocale,
  // Every URL carries its locale: /lt/…, /en/… (§5).
  localePrefix: 'always',
  // No redirects or cookies based on browser language (§2, §5).
  localeDetection: false,
  localeCookie: false,
  // hreflang comes from our own metadata, which knows when a page exists in
  // only one language. next-intl's Link header would list both regardless.
  alternateLinks: false,
  pathnames: nextIntlPathnames(),
});
