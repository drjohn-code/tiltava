/**
 * The route map (BUILD-PROMPT §5). One source for links, hreflang, sitemaps,
 * breadcrumbs and next-intl's localized pathnames.
 *
 * Internal pathnames (the folders under app/[locale]/) are English; each
 * locale has its own external pathname. Every URL carries a locale prefix.
 */
import { SERVICES, CITIES, LOCATIONS, findById } from './catalogue';
import { locales, type Locale } from './locales';
import { SITE_URL } from './site';

/** `live` routes are built and listed in the sitemap; `planned` ones arrive in a later phase. */
export type RouteStatus = 'live' | 'planned';

interface StaticRoute {
  internal: string;
  paths: Record<Locale, string>;
  status: RouteStatus;
  /** Phase of BUILD-PROMPT §14 that builds the page. */
  phase: number;
}

export const STATIC_ROUTES = {
  home: { internal: '/', paths: { lt: '/', en: '/' }, status: 'live', phase: 1 },
  services: {
    internal: '/services',
    paths: { lt: '/paslaugos', en: '/services' },
    status: 'live',
    phase: 4,
  },
  locations: {
    internal: '/locations',
    paths: { lt: '/vietoves', en: '/locations' },
    status: 'live',
    phase: 5,
  },
  technology: {
    internal: '/technology',
    paths: { lt: '/technologijos', en: '/technology' },
    status: 'live',
    phase: 4,
  },
  materials: {
    internal: '/materials',
    paths: { lt: '/medziagos', en: '/materials' },
    status: 'live',
    phase: 4,
  },
  projects: {
    internal: '/projects',
    paths: { lt: '/projektai', en: '/projects' },
    status: 'planned',
    phase: 6,
  },
  about: {
    internal: '/about',
    paths: { lt: '/apie-mus', en: '/about' },
    status: 'live',
    phase: 4,
  },
  guides: {
    internal: '/guides',
    paths: { lt: '/patarimai', en: '/guides' },
    status: 'planned',
    phase: 6,
  },
  costEstimator: {
    internal: '/cost-estimator',
    paths: { lt: '/kainos-skaiciuokle', en: '/cost-estimator' },
    status: 'planned',
    phase: 7,
  },
  faq: { internal: '/faq', paths: { lt: '/duk', en: '/faq' }, status: 'live', phase: 6 },
  standards: {
    internal: '/standards',
    paths: { lt: '/standartai', en: '/standards' },
    status: 'live',
    phase: 4,
  },
  contact: {
    internal: '/contact',
    paths: { lt: '/kontaktai', en: '/contact' },
    status: 'live',
    phase: 4,
  },
  privacy: {
    internal: '/privacy',
    paths: { lt: '/privatumas', en: '/privacy' },
    status: 'live',
    phase: 1,
  },
  cookies: {
    internal: '/cookies',
    paths: { lt: '/slapukai', en: '/cookies' },
    status: 'live',
    phase: 1,
  },
  terms: { internal: '/terms', paths: { lt: '/salygos', en: '/terms' }, status: 'live', phase: 1 },
} as const satisfies Record<string, StaticRoute>;

export type StaticKey = keyof typeof STATIC_ROUTES;

/** Dynamic route patterns; the slugs themselves are localized (see catalogue.ts). */
export const DYNAMIC_ROUTES = {
  service: {
    internal: '/services/[service]',
    paths: { lt: '/paslaugos/[service]', en: '/services/[service]' },
  },
  serviceCity: {
    internal: '/services/[service]/[city]',
    paths: { lt: '/paslaugos/[service]/[city]', en: '/services/[service]/[city]' },
  },
  location: {
    internal: '/locations/[city]',
    paths: { lt: '/vietoves/[city]', en: '/locations/[city]' },
  },
  project: {
    internal: '/projects/[slug]',
    paths: { lt: '/projektai/[slug]', en: '/projects/[slug]' },
  },
  guide: { internal: '/guides/[slug]', paths: { lt: '/patarimai/[slug]', en: '/guides/[slug]' } },
} as const;

export type DynamicKey = keyof typeof DYNAMIC_ROUTES;

/** A reference to one page, independent of language. */
export type PageRef =
  | { key: StaticKey }
  | { key: 'service'; id: string }
  | { key: 'serviceCity'; serviceId: string; cityId: string }
  | { key: 'location'; id: string }
  /** Projects and guides: slugs per locale come from content front matter. */
  | { key: 'project' | 'guide'; slugs: Partial<Record<Locale, string>> };

/** Dynamic route families that are built so far. */
const LIVE_DYNAMIC: ReadonlySet<DynamicKey> = new Set<DynamicKey>(['service', 'location']);

function prefixed(locale: Locale, path: string): string {
  return path === '/' ? `/${locale}` : `/${locale}${path}`;
}

/** The localized path (with locale prefix) of a page, or null if it doesn't exist in that language. */
export function localizedPath(locale: Locale, ref: PageRef): string | null {
  switch (ref.key) {
    case 'service': {
      const slug = findById(SERVICES, ref.id)?.slugs[locale];
      return slug
        ? prefixed(locale, DYNAMIC_ROUTES.service.paths[locale].replace('[service]', slug))
        : null;
    }
    case 'serviceCity': {
      const service = findById(SERVICES, ref.serviceId)?.slugs[locale];
      const city = findById(CITIES, ref.cityId)?.slugs[locale];
      if (!service || !city) return null;
      return prefixed(
        locale,
        DYNAMIC_ROUTES.serviceCity.paths[locale]
          .replace('[service]', service)
          .replace('[city]', city),
      );
    }
    case 'location': {
      const slug = findById(LOCATIONS, ref.id)?.slugs[locale];
      return slug
        ? prefixed(locale, DYNAMIC_ROUTES.location.paths[locale].replace('[city]', slug))
        : null;
    }
    case 'project':
    case 'guide': {
      const slug = ref.slugs[locale];
      return slug
        ? prefixed(locale, DYNAMIC_ROUTES[ref.key].paths[locale].replace('[slug]', slug))
        : null;
    }
    default:
      return prefixed(locale, STATIC_ROUTES[ref.key].paths[locale]);
  }
}

/** Like localizedPath, but throws if the page doesn't exist in that language. */
export function pathFor(locale: Locale, ref: PageRef): string {
  const path = localizedPath(locale, ref);
  if (!path) throw new Error(`No ${locale} path for ${JSON.stringify(ref)}`);
  return path;
}

/** Shorthand for static pages. */
export function href(locale: Locale, key: StaticKey): string {
  return prefixed(locale, STATIC_ROUTES[key].paths[locale]);
}

/** All language versions of a page that exist. Drives hreflang and the language switch. */
export function alternatesFor(ref: PageRef): Partial<Record<Locale, string>> {
  const out: Partial<Record<Locale, string>> = {};
  for (const locale of locales) {
    const path = localizedPath(locale, ref);
    if (path) out[locale] = path;
  }
  return out;
}

export function isLive(ref: PageRef): boolean {
  if (ref.key in STATIC_ROUTES) return STATIC_ROUTES[ref.key as StaticKey].status === 'live';
  return LIVE_DYNAMIC.has(ref.key as DynamicKey);
}

export function liveStaticKeys(): StaticKey[] {
  return (Object.keys(STATIC_ROUTES) as StaticKey[]).filter(
    (k) => STATIC_ROUTES[k].status === 'live',
  );
}

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

/** next-intl `pathnames` config, generated from the map above. */
export function nextIntlPathnames() {
  const pathnames: Record<string, string | Record<Locale, string>> = {};
  for (const route of [...Object.values(STATIC_ROUTES), ...Object.values(DYNAMIC_ROUTES)]) {
    const { lt, en } = route.paths;
    pathnames[route.internal] = lt === en ? lt : { lt, en };
  }
  return pathnames;
}

/**
 * Header navigation (§8.1). Projects and Guides join once real projects and
 * reviewed guides exist (§8.8, §8.10); until then they'd be empty pages.
 */
export const MAIN_NAV = [
  'services',
  'locations',
  'technology',
  'materials',
  'about',
  'contact',
] as const satisfies readonly StaticKey[];

export const FOOTER_NAV = [
  'services',
  'locations',
  'technology',
  'materials',
  'about',
  'standards',
  'faq',
  'contact',
] as const satisfies readonly StaticKey[];

export const LEGAL_NAV = ['privacy', 'cookies', 'terms'] as const satisfies readonly StaticKey[];

let livePaths: Set<string> | null = null;

/**
 * Whether a site path (with locale prefix) points at a page that is built.
 * Links to planned pages are not prefetched: they 404 until their phase.
 */
export function isLivePath(path: string): boolean {
  const clean = path.split(/[?#]/)[0] ?? path;
  livePaths ??= new Set(liveStaticKeys().flatMap((k) => locales.map((l) => href(l, k))));
  if (livePaths.has(clean)) return true;
  for (const key of LIVE_DYNAMIC) {
    for (const locale of locales) {
      const base = prefixed(locale, DYNAMIC_ROUTES[key].paths[locale].split('/[')[0]!);
      if (clean.startsWith(`${base}/`)) return true;
    }
  }
  return false;
}
