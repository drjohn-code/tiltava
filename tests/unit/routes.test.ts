import { describe, expect, it } from 'vitest';
import { CITIES, LOCATIONS, SERVICES } from '@/lib/catalogue';
import {
  STATIC_ROUTES,
  alternatesFor,
  href,
  isLive,
  isLivePath,
  liveStaticKeys,
  localizedPath,
  nextIntlPathnames,
  pathFor,
  type StaticKey,
} from '@/lib/routes';

describe('static routes', () => {
  it('prefixes every path with its locale; home has no trailing slash', () => {
    expect(href('lt', 'home')).toBe('/lt');
    expect(href('en', 'home')).toBe('/en');
    expect(href('lt', 'services')).toBe('/lt/paslaugos');
    expect(href('en', 'costEstimator')).toBe('/en/cost-estimator');
    expect(href('lt', 'about')).toBe('/lt/apie-mus');
  });

  it('matches the URL map in BUILD-PROMPT §5', () => {
    const expected: Record<StaticKey, [string, string]> = {
      home: ['/lt', '/en'],
      services: ['/lt/paslaugos', '/en/services'],
      locations: ['/lt/vietoves', '/en/locations'],
      technology: ['/lt/technologijos', '/en/technology'],
      materials: ['/lt/medziagos', '/en/materials'],
      projects: ['/lt/projektai', '/en/projects'],
      about: ['/lt/apie-mus', '/en/about'],
      guides: ['/lt/patarimai', '/en/guides'],
      costEstimator: ['/lt/kainos-skaiciuokle', '/en/cost-estimator'],
      faq: ['/lt/duk', '/en/faq'],
      standards: ['/lt/standartai', '/en/standards'],
      contact: ['/lt/kontaktai', '/en/contact'],
      privacy: ['/lt/privatumas', '/en/privacy'],
      cookies: ['/lt/slapukai', '/en/cookies'],
      terms: ['/lt/salygos', '/en/terms'],
    };
    for (const [key, [lt, en]] of Object.entries(expected) as [StaticKey, [string, string]][]) {
      expect(alternatesFor({ key })).toEqual({ lt, en });
    }
  });

  it('lists the built pages as live; projects, guides and the estimator wait', () => {
    expect(liveStaticKeys().sort()).toEqual([
      'about',
      'contact',
      'cookies',
      'faq',
      'home',
      'locations',
      'materials',
      'privacy',
      'services',
      'standards',
      'technology',
      'terms',
    ]);
    expect(isLive({ key: 'home' })).toBe(true);
    expect(isLive({ key: 'services' })).toBe(true);
    expect(isLive({ key: 'service', id: 'new-homes' })).toBe(true);
    expect(isLive({ key: 'location', id: 'lithuania' })).toBe(true);
    expect(isLive({ key: 'projects' })).toBe(false);
    expect(isLive({ key: 'guides' })).toBe(false);
  });
});

describe('service catalogue', () => {
  it('has the 24 services of §8.4 plus 8 from the keyword research, with unique ids', () => {
    expect(SERVICES).toHaveLength(32);
    expect(new Set(SERVICES.map((s) => s.id)).size).toBe(32);
  });

  it('uses unique, plain-ASCII slugs per locale', () => {
    for (const list of [SERVICES, CITIES, LOCATIONS]) {
      for (const locale of ['lt', 'en'] as const) {
        const slugs = list.map((e) => e.slugs[locale]).filter((s): s is string => Boolean(s));
        expect(new Set(slugs).size).toBe(slugs.length);
        for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      }
    }
  });

  it('localizes service slugs and links the two languages', () => {
    expect(alternatesFor({ key: 'service', id: 'new-homes' })).toEqual({
      lt: '/lt/paslaugos/namu-statyba-iki-rakto',
      en: '/en/services/new-homes',
    });
  });

  it('gives Canada-only services no Lithuanian page', () => {
    expect(alternatesFor({ key: 'service', id: 'laneway-garden-suites' })).toEqual({
      en: '/en/services/laneway-garden-suites',
    });
    expect(localizedPath('lt', { key: 'service', id: 'multiplex' })).toBeNull();
    expect(() => pathFor('lt', { key: 'service', id: 'multiplex' })).toThrow();
  });

  it('builds service × city paths only where both slugs exist', () => {
    expect(
      localizedPath('lt', {
        key: 'serviceCity',
        serviceId: 'old-house-renovation',
        cityId: 'vilnius',
      }),
    ).toBe('/lt/paslaugos/senu-namu-renovacija/vilnius');
    expect(
      localizedPath('lt', {
        key: 'serviceCity',
        serviceId: 'old-house-renovation',
        cityId: 'toronto',
      }),
    ).toBeNull();
  });

  it('uses content slugs for projects and guides', () => {
    expect(
      alternatesFor({ key: 'guide', slugs: { lt: 'fasado-siltinimas', en: 'facade-insulation' } }),
    ).toEqual({
      lt: '/lt/patarimai/fasado-siltinimas',
      en: '/en/guides/facade-insulation',
    });
  });
});

describe('next-intl pathnames', () => {
  it('covers every route and keeps identical paths as strings', () => {
    const pathnames = nextIntlPathnames();
    expect(pathnames['/']).toBe('/');
    expect(pathnames['/services']).toEqual({ lt: '/paslaugos', en: '/services' });
    expect(pathnames['/services/[service]']).toEqual({
      lt: '/paslaugos/[service]',
      en: '/services/[service]',
    });
    expect(Object.keys(pathnames)).toHaveLength(Object.keys(STATIC_ROUTES).length + 5);
  });
});

describe('isLivePath', () => {
  it('knows which pages are built', () => {
    expect(isLivePath('/lt')).toBe(true);
    expect(isLivePath('/en/privacy')).toBe(true);
    expect(isLivePath('/lt/privatumas#teises')).toBe(true);
    expect(isLivePath('/lt/kontaktai')).toBe(true);
    expect(isLivePath('/en/services/new-homes')).toBe(true);
    expect(isLivePath('/lt/vietoves/lietuva')).toBe(true);
    expect(isLivePath('/lt/projektai')).toBe(false);
    expect(isLivePath('/en/guides/some-guide')).toBe(false);
  });
});

describe('service categories and offices', () => {
  it('puts every service in a category', async () => {
    const { CATEGORIES } = await import('@/lib/catalogue');
    const ids = new Set(CATEGORIES.map((c) => c.id));
    for (const s of SERVICES) expect(ids.has(s.category)).toBe(true);
  });

  it('gives every location an office and pages in both languages', async () => {
    const { OFFICES } = await import('@/lib/organization');
    for (const loc of LOCATIONS) {
      expect(OFFICES.some((o) => o.id === loc.office)).toBe(true);
      expect(Object.keys(alternatesFor({ key: 'location', id: loc.id })).sort()).toEqual([
        'en',
        'lt',
      ]);
    }
  });
});
