import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { requirePage } from './content';
import type { Crumb } from './jsonld';
import { isLocale, type Locale } from './locales';
import { absoluteUrl, href, type StaticKey } from './routes';
import { buildMetadata } from './seo';

export type LocaleParams = { params: Promise<{ locale: string }> };

/** Static pages with their own content file and a navigation label. */
export type ContentPageKey = Exclude<StaticKey, 'home' | 'costEstimator'>;

export async function resolveLocale(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  return locale;
}

/** Home → … breadcrumbs, with absolute URLs for JSON-LD. */
export async function crumbs(
  locale: Locale,
  trail: readonly { name: string; path: string }[],
): Promise<Crumb[]> {
  const t = await getTranslations({ locale });
  return [
    { name: t('breadcrumbs.home'), url: absoluteUrl(href(locale, 'home')) },
    ...trail.map((c) => ({ name: c.name, url: absoluteUrl(c.path) })),
  ];
}

/** Everything a static content page (content/<locale>/pages/<key>.mdx) needs. */
export async function staticPage(params: Promise<{ locale: string }>, key: ContentPageKey) {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale });
  const doc = requirePage(locale, key);
  const path = href(locale, key);
  return {
    locale,
    t,
    doc,
    url: absoluteUrl(path),
    crumbs: await crumbs(locale, [{ name: t(`nav.${key}`), path }]),
  };
}

export function staticMetadata(key: ContentPageKey) {
  return async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
    const { locale } = await params;
    if (!isLocale(locale)) notFound();
    const doc = requirePage(locale, key);
    return buildMetadata({
      locale,
      page: { key },
      title: doc.title,
      description: doc.description,
      ogImageKey: key,
    });
  };
}
