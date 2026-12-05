import type { Locale } from './locales';

/**
 * Service, city and location catalogue (BUILD-PROMPT §8.4–§8.5). Slugs are the
 * single source for URLs; page copy lives in content/ (Phase 5).
 *
 * A locale without a slug means the page does not exist in that language:
 * Lithuanian pages target Lithuania, so Canada-only services have no LT page.
 */
export type Market = 'CA' | 'LT';

export interface ServiceEntry {
  /** Stable id (the EN slug). */
  id: string;
  slugs: Partial<Record<Locale, string>>;
  markets: readonly Market[];
}

const s = (id: string, lt: string | null, markets: readonly Market[]): ServiceEntry => ({
  id,
  slugs: lt ? { en: id, lt } : { en: id },
  markets,
});

export const SERVICES: readonly ServiceEntry[] = [
  s('new-homes', 'namu-statyba-iki-rakto', ['CA', 'LT']),
  s('old-house-renovation', 'senu-namu-renovacija', ['CA', 'LT']),
  s('heritage-homes', 'paveldo-pastatu-restauravimas', ['CA', 'LT']),
  s('whole-home-renovation', 'kapitalinis-namo-remontas', ['CA', 'LT']),
  s('apartment-renovation', 'butu-remontas-iki-rakto', ['CA', 'LT']),
  s('home-additions', 'priestatai-ir-mansardos', ['CA', 'LT']),
  s('basement-underpinning', 'pamatu-stiprinimas-ir-hidroizoliacija', ['CA', 'LT']),
  s('laneway-garden-suites', null, ['CA']),
  s('multiplex', null, ['CA']),
  s('kitchens-bathrooms', 'virtuves-ir-vonios-remontas', ['CA', 'LT']),
  s('roofing', 'stogu-dengimas', ['CA', 'LT']),
  s('facades-insulation', 'fasadu-siltinimas', ['CA', 'LT']),
  s('windows-doors', 'langu-ir-duru-keitimas', ['CA', 'LT']),
  s('foundations', 'pamatu-irengimas', ['CA', 'LT']),
  s('interior-finishing', 'vidaus-apdaila', ['CA', 'LT']),
  s('energy-retrofits', 'energinis-efektyvumas', ['CA', 'LT']),
  s('apartment-building-modernisation', 'daugiabuciu-renovacija', ['LT']),
  s('general-contracting', 'generaline-ranga', ['CA', 'LT']),
  s('design-build', 'projektavimas-ir-statyba', ['CA', 'LT']),
  s('construction-management', 'statybos-valdymas', ['CA', 'LT']),
  s('pre-construction', 'samatos-ir-planavimas', ['CA', 'LT']),
  s('commercial-fit-outs', 'komerciniu-patalpu-irengimas', ['CA', 'LT']),
  s('industrial-warehouses', 'sandeliu-ir-pramoniniu-pastatu-statyba', ['CA', 'LT']),
  s('multi-family', 'daugiabuciu-statyba', ['CA', 'LT']),
];

/**
 * Cities for service × city pages (§8.4). [CONFIRM: final city list]
 * LT slugs exist only for Lithuanian cities: LT pages target Lithuania.
 */
export interface CityEntry {
  id: string;
  slugs: Partial<Record<Locale, string>>;
  market: Market;
  region: 'greater-vancouver' | 'greater-toronto' | 'lithuania';
}

export const CITIES: readonly CityEntry[] = [
  { id: 'vancouver', slugs: { en: 'vancouver' }, market: 'CA', region: 'greater-vancouver' },
  {
    id: 'north-vancouver',
    slugs: { en: 'north-vancouver' },
    market: 'CA',
    region: 'greater-vancouver',
  },
  {
    id: 'west-vancouver',
    slugs: { en: 'west-vancouver' },
    market: 'CA',
    region: 'greater-vancouver',
  },
  { id: 'burnaby', slugs: { en: 'burnaby' }, market: 'CA', region: 'greater-vancouver' },
  { id: 'surrey', slugs: { en: 'surrey' }, market: 'CA', region: 'greater-vancouver' },
  { id: 'toronto', slugs: { en: 'toronto' }, market: 'CA', region: 'greater-toronto' },
  { id: 'mississauga', slugs: { en: 'mississauga' }, market: 'CA', region: 'greater-toronto' },
  { id: 'oakville', slugs: { en: 'oakville' }, market: 'CA', region: 'greater-toronto' },
  { id: 'vilnius', slugs: { en: 'vilnius', lt: 'vilnius' }, market: 'LT', region: 'lithuania' },
  { id: 'kaunas', slugs: { en: 'kaunas', lt: 'kaunas' }, market: 'LT', region: 'lithuania' },
  { id: 'klaipeda', slugs: { en: 'klaipeda', lt: 'klaipeda' }, market: 'LT', region: 'lithuania' },
];

/**
 * Location pages (§8.5): three hubs, with Vilnius, Kaunas and Klaipėda under Lithuania.
 * Whether the Canadian hubs get Lithuanian pages is decided in Phase 5; until
 * then they have no LT slug.
 */
export interface LocationEntry {
  id: string;
  slugs: Partial<Record<Locale, string>>;
  parent?: string;
}

export const LOCATIONS: readonly LocationEntry[] = [
  { id: 'greater-vancouver', slugs: { en: 'greater-vancouver' } },
  { id: 'greater-toronto', slugs: { en: 'greater-toronto' } },
  { id: 'lithuania', slugs: { en: 'lithuania', lt: 'lietuva' } },
  { id: 'vilnius', slugs: { en: 'vilnius', lt: 'vilnius' }, parent: 'lithuania' },
  { id: 'kaunas', slugs: { en: 'kaunas', lt: 'kaunas' }, parent: 'lithuania' },
  { id: 'klaipeda', slugs: { en: 'klaipeda', lt: 'klaipeda' }, parent: 'lithuania' },
];

export function findBySlug<T extends { slugs: Partial<Record<Locale, string>> }>(
  list: readonly T[],
  locale: Locale,
  slug: string,
): T | undefined {
  return list.find((e) => e.slugs[locale] === slug);
}

export function findById<T extends { id: string }>(list: readonly T[], id: string): T | undefined {
  return list.find((e) => e.id === id);
}
