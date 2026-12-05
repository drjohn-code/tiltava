export const locales = ['lt', 'en'] as const;
export type Locale = (typeof locales)[number];

/** Lithuanian is the default (BUILD-PROMPT §5). Never chosen by IP or browser language. */
export const defaultLocale: Locale = 'lt';

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}

export function otherLocale(locale: Locale): Locale {
  return locale === 'lt' ? 'en' : 'lt';
}

/** Open Graph locale codes. English targets Canada first (§5). */
export const ogLocale: Record<Locale, string> = { lt: 'lt_LT', en: 'en_CA' };
