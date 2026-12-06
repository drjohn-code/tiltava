/**
 * Canonical origin for canonical URLs, hreflang, sitemap, Open Graph and JSON-LD.
 * [CONFIRM: production domain] Defaults to tiltava.com until the domain is confirmed.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://tiltava.com').replace(
  /\/+$/,
  '',
);

export const SITE_NAME = 'Tiltava';

export const features = {
  estimator: process.env.NEXT_PUBLIC_FEATURE_ESTIMATOR === 'true',
  projects: process.env.NEXT_PUBLIC_FEATURE_PROJECTS === 'true',
  /**
   * Development pages such as /{locale}/dev/motion (BUILD-PROMPT §14, phase 2).
   * Never built for Vercel production; on elsewhere (local, CI, previews)
   * unless DEV_PAGES=false. Always noindex and never in the sitemap.
   */
  devPages: process.env.VERCEL_ENV !== 'production' && process.env.DEV_PAGES !== 'false',
} as const;
