import { allHomes, allLocations, allPages, allServices } from 'content-collections';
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

/** Service copy by service id (the file name). */
export function getService(locale: Locale, id: string) {
  return allServices.find((d) => d.locale === locale && d.key === id) ?? null;
}

export type ServiceDoc = NonNullable<ReturnType<typeof getService>>;

export function getLocation(locale: Locale, id: string) {
  return allLocations.find((d) => d.locale === locale && d.key === id) ?? null;
}

/** Like getPage, but the page must exist: for pages that are built in both languages. */
export function requirePage(locale: Locale, key: string): PageDoc {
  const doc = getPage(locale, key);
  if (!doc) throw new Error(`Missing content/${locale}/pages/${key}.mdx`);
  return doc;
}
