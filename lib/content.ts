import { allHomes, allPages } from 'content-collections';
import type { Locale } from './locales';

export function getHome(locale: Locale) {
  const doc = allHomes.find((d) => d.locale === locale);
  if (!doc) throw new Error(`Missing content/${locale}/pages/home.mdx`);
  return doc;
}

export function getPage(locale: Locale, key: string) {
  return allPages.find((d) => d.locale === locale && d.key === key) ?? null;
}

export type PageDoc = NonNullable<ReturnType<typeof getPage>>;
