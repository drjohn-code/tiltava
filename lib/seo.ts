import type { Metadata } from 'next';
import { locales, ogLocale, otherLocale, type Locale } from './locales';
import { absoluteUrl, alternatesFor, type PageRef } from './routes';
import { SITE_NAME } from './site';

export const TITLE_MAX = 60;
export const DESCRIPTION_MIN = 120;
export const DESCRIPTION_MAX = 160;

/**
 * hreflang map for a page: every language version that exists, plus
 * x-default → the Lithuanian URL (§5). Pages that exist in one language only
 * list just that language.
 */
export function hreflangFor(ref: PageRef): Record<string, string> {
  const alternates = alternatesFor(ref);
  const languages: Record<string, string> = {};
  for (const locale of locales) {
    const path = alternates[locale];
    if (path) languages[locale] = absoluteUrl(path);
  }
  if (alternates.lt && alternates.en) languages['x-default'] = absoluteUrl(alternates.lt);
  return languages;
}

/** Key of the generated Open Graph image (/og/<locale>/<key>.png). */
export function ogImagePath(locale: Locale, key: string): string {
  return `/og/${locale}/${key}.png`;
}

interface BuildMetadataInput {
  locale: Locale;
  page: PageRef;
  title: string;
  description: string;
  /** Open Graph image key; omit to use the site default. */
  ogImageKey?: string;
  noindex?: boolean;
}

export function buildMetadata({
  locale,
  page,
  title,
  description,
  ogImageKey = 'home',
  noindex = false,
}: BuildMetadataInput): Metadata {
  const alternates = alternatesFor(page);
  const self = alternates[locale];
  if (!self) throw new Error(`Page ${JSON.stringify(page)} has no ${locale} version`);
  const url = absoluteUrl(self);
  const image = {
    url: absoluteUrl(ogImagePath(locale, ogImageKey)),
    width: 1200,
    height: 630,
    alt: title,
  };
  const other = otherLocale(locale);

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: hreflangFor(page) },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      url,
      title,
      description,
      locale: ogLocale[locale],
      ...(alternates[other] ? { alternateLocale: [ogLocale[other]] } : {}),
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true },
  };
}
