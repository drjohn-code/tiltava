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
} as const;
