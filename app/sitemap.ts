import type { MetadataRoute } from 'next';
import { getPage } from '@/lib/content';
import { locales } from '@/lib/locales';
import { absoluteUrl, alternatesFor, liveStaticKeys } from '@/lib/routes';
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

  return entries;
}
