import { defineCollection, defineConfig } from '@content-collections/core';
import { compile } from '@mdx-js/mdx';
import remarkGfm from 'remark-gfm';
import { z } from 'zod';
import { remarkConfirmMarkers } from './lib/mdx/remark-confirm';

/**
 * Content lives in content/{lt,en}/… as MDX with typed front matter.
 * File layout: content/<locale>/<kind>/<key>.mdx. The structure is CMS-ready:
 * a headless CMS can replace this layer later without touching pages.
 */

const locale = z.enum(['lt', 'en']);

/** Titles ≤ 60 characters; descriptions ~150–160 (BUILD-PROMPT §2). */
const seo = {
  title: z.string().min(10).max(60),
  description: z.string().min(120).max(160),
};

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');

function pathInfo(path: string) {
  // e.g. "lt/pages/privacy"
  const [loc, , key] = path.split('/');
  return { locale: locale.parse(loc), key: key ?? '' };
}

async function compileMdx(source: string): Promise<string> {
  const file = await compile(source, {
    outputFormat: 'function-body',
    remarkPlugins: [remarkGfm, remarkConfirmMarkers],
    development: false,
  });
  return String(file);
}

/** Home page: structured sections. Phase 1 has the hero; Phase 3 adds the rest. */
const home = defineCollection({
  name: 'home',
  directory: 'content',
  include: '*/pages/home.mdx',
  schema: z.object({
    ...seo,
    ogLabel: z.string(),
    hero: z.object({
      eyebrow: z.string(),
      h1: z.string(),
      lead: z.string(),
      ctaPrimary: z.string(),
      ctaSecondary: z.string(),
      trust: z.array(z.string()).min(1),
    }),
    content: z.string(),
  }),
  transform: (doc) => ({ ...doc, ...pathInfo(doc._meta.path) }),
});

/** Long-form pages (legal now; technology, about, materials… in Phase 4). */
const pages = defineCollection({
  name: 'pages',
  directory: 'content',
  include: '*/pages/*.mdx',
  exclude: '*/pages/home.mdx',
  schema: z.object({
    ...seo,
    h1: z.string(),
    lead: z.string().optional(),
    ogLabel: z.string(),
    updated: isoDate,
    draft: z.boolean().default(false),
    content: z.string(),
  }),
  transform: async (doc, { cache }) => {
    const mdx = await cache(doc.content, compileMdx);
    return { ...doc, ...pathInfo(doc._meta.path), mdx };
  },
});

export default defineConfig({
  content: [home, pages],
});
