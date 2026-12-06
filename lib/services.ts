import { CATEGORIES, SERVICES, findById, type CategoryId, type ServiceEntry } from './catalogue';
import { getService } from './content';
import type { Locale } from './locales';
import { pathFor } from './routes';

export interface ServiceLink {
  id: string;
  name: string;
  summary: string;
  href: string;
  entry: ServiceEntry;
}

/** A service's name, summary and link in one language, or null if it has no page there. */
export function serviceLink(locale: Locale, id: string): ServiceLink | null {
  const entry = findById(SERVICES, id);
  const doc = getService(locale, id);
  if (!entry || !entry.slugs[locale] || !doc) return null;
  return {
    id,
    name: doc.h1,
    summary: doc.summary,
    href: pathFor(locale, { key: 'service', id }),
    entry,
  };
}

export function serviceLinksIn(locale: Locale, category: CategoryId): ServiceLink[] {
  return SERVICES.filter((s) => s.category === category)
    .map((s) => serviceLink(locale, s.id))
    .filter((s): s is ServiceLink => s !== null);
}

export function categoryAnchor(locale: Locale, category: CategoryId): string {
  return CATEGORIES.find((c) => c.id === category)!.anchors[locale];
}

/** Services with a page in this language, optionally limited to one market. */
export function serviceLinksForMarket(locale: Locale, market?: 'CA' | 'LT'): ServiceLink[] {
  return SERVICES.filter((s) => !market || s.markets.includes(market))
    .map((s) => serviceLink(locale, s.id))
    .filter((s): s is ServiceLink => s !== null);
}
