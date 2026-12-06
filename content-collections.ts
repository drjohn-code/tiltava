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

const faqItem = z.object({ q: z.string().min(5), a: z.string().min(20) });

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

/** Home page: every section's copy, in build order (§8.2). */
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
      // Kept to one short sentence: the hero is a headline, not a brochure.
      lead: z.string().max(140),
      ctaPrimary: z.string(),
      ctaSecondary: z.string(),
      /** Optional proof points under the CTAs. */
      trust: z.array(z.string()).optional(),
    }),
    services: z.object({ h2: z.string(), intro: z.string() }),
    method: z.object({ h2: z.string(), intro: z.string(), cta: z.string() }),
    materials: z.object({ h2: z.string(), body: z.string(), cta: z.string() }),
    technology: z.object({
      h2: z.string(),
      body: z.string(),
      stats: z.array(z.object({ value: z.string(), label: z.string() })).min(2),
      cta: z.string(),
    }),
    locations: z.object({ h2: z.string(), intro: z.string() }),
    faq: z.object({ h2: z.string(), items: z.array(faqItem).min(3) }),
    handover: z.object({ h2: z.string(), body: z.string(), typesLabel: z.string() }),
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
    faq: z.array(faqItem).optional(),
    faqGroups: z.array(z.object({ title: z.string(), items: z.array(faqItem).min(1) })).optional(),
    content: z.string(),
  }),
  transform: async (doc, { cache }) => {
    const mdx = await cache(doc.content, compileMdx);
    return { ...doc, ...pathInfo(doc._meta.path), mdx };
  },
});

/**
 * Service pages (§8.4): content/<locale>/services/<service id>.mdx. The file
 * name is the service id from lib/catalogue.ts; the URL slug comes from there.
 */
const services = defineCollection({
  name: 'services',
  directory: 'content',
  include: '*/services/*.mdx',
  schema: z.object({
    ...seo,
    h1: z.string(),
    /** One line for cards on the home page and the services hub. */
    summary: z.string().min(30).max(150),
    /** Direct answer: what it is, who it's for, how we deliver it. */
    lead: z.string().min(80),
    included: z.array(z.string()).min(4),
    faq: z.array(faqItem).min(3),
    updated: isoDate,
    content: z.string(),
  }),
  transform: async (doc, { cache }) => {
    const mdx = await cache(doc.content, compileMdx);
    return { ...doc, ...pathInfo(doc._meta.path), mdx };
  },
});

/** Location pages (§8.5): content/<locale>/locations/<location id>.mdx. */
const locations = defineCollection({
  name: 'locations',
  directory: 'content',
  include: '*/locations/*.mdx',
  schema: z.object({
    ...seo,
    h1: z.string(),
    summary: z.string().min(30).max(170),
    lead: z.string().min(80),
    faq: z.array(faqItem).min(2),
    updated: isoDate,
    content: z.string(),
  }),
  transform: async (doc, { cache }) => {
    const mdx = await cache(doc.content, compileMdx);
    return { ...doc, ...pathInfo(doc._meta.path), mdx };
  },
});

export default defineConfig({
  content: [home, pages, services, locations],
});
