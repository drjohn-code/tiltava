import type { MetadataRoute } from 'next';
import { LOCATIONS, SERVICES } from '@/lib/catalogue';
import { getLocation, getPage, getService } from '@/lib/content';
import { locales } from '@/lib/locales';
import { absoluteUrl, alternatesFor, liveStaticKeys, type PageRef } from '@/lib/routes';
import { hreflangFor } from '@/lib/seo';

/**
 * Every indexable URL with its language alternates (§9). Only built (`live`)
 * routes are listed; drafts, examples, 404s and feature-flagged pages are not.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const key of liveStaticKeys()) {
    const page = { key } as const;
    const alternates = alternatesFor(page);
    const languages = hreflangFor(page);
    for (const locale of locales) {
      const path = alternates[locale];
      if (!path) continue;
      const doc = getPage(locale, key);
      if (doc?.draft) continue;
      entries.push({
        url: absoluteUrl(path),
        ...(doc?.updated ? { lastModified: doc.updated } : {}),
        alternates: { languages },
      });
    }
  }

  const dynamicPages: { ref: PageRef; updated: (l: (typeof locales)[number]) => string | null }[] =
    [
      ...SERVICES.map((s) => ({
        ref: { key: 'service', id: s.id } as const,
        updated: (l: (typeof locales)[number]) => getService(l, s.id)?.updated ?? null,
      })),
      ...LOCATIONS.map((x) => ({
        ref: { key: 'location', id: x.id } as const,
        updated: (l: (typeof locales)[number]) => getLocation(l, x.id)?.updated ?? null,
      })),
    ];
  for (const { ref, updated } of dynamicPages) {
    const alternates = alternatesFor(ref);
    const languages = hreflangFor(ref);
    for (const locale of locales) {
      const path = alternates[locale];
      const date = updated(locale);
      if (!path || !date) continue;
      entries.push({ url: absoluteUrl(path), lastModified: date, alternates: { languages } });
    }
  }

  return entries;
}
