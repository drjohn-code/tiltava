import type { Locale } from './locales';

/**
 * Service, city and location catalogue (BUILD-PROMPT §8.4–§8.5). Slugs are the
 * single source for URLs; page copy lives in content/ (Phase 5).
 *
 * A locale without a slug means the page does not exist in that language:
 * Lithuanian pages target Lithuania, so Canada-only services have no LT page.
 */
export type Market = 'CA' | 'LT';

/**
 * Service categories: the cards on the home page and the sections of the
 * services hub. Names and intros are UI strings (messages/*.json, `categories`).
 */
export const CATEGORIES = [
  { id: 'new-build', anchors: { en: 'new-construction', lt: 'nauja-statyba' } },
  { id: 'renovation', anchors: { en: 'renovation', lt: 'renovacija' } },
  { id: 'home', anchors: { en: 'home-renovation', lt: 'namu-ir-butu-remontas' } },
  { id: 'envelope', anchors: { en: 'roofs-facades-energy', lt: 'stogai-fasadai-energija' } },
  { id: 'commercial', anchors: { en: 'commercial', lt: 'komercine-statyba' } },
] as const satisfies readonly { id: string; anchors: Record<Locale, string> }[];

export type CategoryId = (typeof CATEGORIES)[number]['id'];

export interface ServiceEntry {
  /** Stable id (the EN slug). */
  id: string;
  slugs: Partial<Record<Locale, string>>;
  markets: readonly Market[];
  category: CategoryId;
}

const s = (
  id: string,
  lt: string | null,
  markets: readonly Market[],
  category: CategoryId,
): ServiceEntry => ({
  id,
  slugs: lt ? { en: id, lt } : { en: id },
  markets,
  category,
});

export const SERVICES: readonly ServiceEntry[] = [
  s('new-homes', 'namu-statyba-iki-rakto', ['CA', 'LT'], 'new-build'),
  s('old-house-renovation', 'senu-namu-renovacija', ['CA', 'LT'], 'renovation'),
  s('heritage-homes', 'paveldo-pastatu-restauravimas', ['CA', 'LT'], 'renovation'),
  s('whole-home-renovation', 'kapitalinis-namo-remontas', ['CA', 'LT'], 'renovation'),
  s('apartment-renovation', 'butu-remontas-iki-rakto', ['CA', 'LT'], 'home'),
  s('home-additions', 'priestatai-ir-mansardos', ['CA', 'LT'], 'home'),
  s('basement-underpinning', 'pamatu-stiprinimas-ir-hidroizoliacija', ['CA', 'LT'], 'renovation'),
  s('laneway-garden-suites', null, ['CA'], 'new-build'),
  s('multiplex', null, ['CA'], 'new-build'),
  s('kitchens-bathrooms', 'virtuves-ir-vonios-remontas', ['CA', 'LT'], 'home'),
  s('roofing', 'stogu-dengimas', ['CA', 'LT'], 'envelope'),
  s('facades-insulation', 'fasadu-siltinimas', ['CA', 'LT'], 'envelope'),
  s('windows-doors', 'langu-ir-duru-keitimas', ['CA', 'LT'], 'envelope'),
  s('foundations', 'pamatu-irengimas', ['CA', 'LT'], 'new-build'),
  s('interior-finishing', 'vidaus-apdaila', ['CA', 'LT'], 'home'),
  s('energy-retrofits', 'energinis-efektyvumas', ['CA', 'LT'], 'envelope'),
  s('apartment-building-modernisation', 'daugiabuciu-renovacija', ['LT'], 'renovation'),
  s('general-contracting', 'generaline-ranga', ['CA', 'LT'], 'commercial'),
  s('design-build', 'projektavimas-ir-statyba', ['CA', 'LT'], 'commercial'),
  s('construction-management', 'statybos-valdymas', ['CA', 'LT'], 'commercial'),
  s('pre-construction', 'samatos-ir-planavimas', ['CA', 'LT'], 'commercial'),
  s('commercial-fit-outs', 'komerciniu-patalpu-irengimas', ['CA', 'LT'], 'commercial'),
  s('industrial-warehouses', 'sandeliu-ir-pramoniniu-pastatu-statyba', ['CA', 'LT'], 'commercial'),
  s('multi-family', 'daugiabuciu-statyba', ['CA', 'LT'], 'commercial'),
  // Added 2026-12-06 from the keyword research in docs/knowledge-base/02 §2.
  s('timber-frame-houses', 'karkasiniu-namu-statyba', ['CA', 'LT'], 'new-build'),
  s('seismic-upgrades', null, ['CA'], 'renovation'),
  s('structural-alterations', 'laikanciuju-sienu-perplanavimas', ['CA', 'LT'], 'home'),
  s('basement-suites', null, ['CA'], 'home'),
  s('decks-outdoor-structures', 'terasos-ir-pavesines', ['CA', 'LT'], 'home'),
  s('balconies', 'balkonu-irengimas-ir-stiklinimas', ['CA', 'LT'], 'home'),
  s('building-systems', 'sildymo-vedinimo-ir-vandentiekio-sistemos', ['CA', 'LT'], 'envelope'),
  s('concrete-steel-works', 'betonavimo-ir-metalo-konstrukciju-darbai', ['CA', 'LT'], 'commercial'),
];

/** Services in one category that have a page in the given language. */
export function servicesIn(category: CategoryId, locale: Locale): ServiceEntry[] {
  return SERVICES.filter((x) => x.category === category && x.slugs[locale]);
}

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
 * Location pages (§8.5): one per region, each with its office. All three exist
 * in both languages, so Lithuanian visitors can find the Canadian offices too.
 * City pages under Lithuania (Vilnius, Kaunas, Klaipėda) wait for the final
 * city list. [CONFIRM: cities served in each market]
 */
export interface LocationEntry {
  id: 'greater-vancouver' | 'greater-toronto' | 'lithuania';
  slugs: Partial<Record<Locale, string>>;
  market: Market;
  /** The office that serves this region (lib/organization.ts). */
  office: 'vancouver' | 'toronto' | 'vilnius';
}

export const LOCATIONS: readonly LocationEntry[] = [
  {
    id: 'lithuania',
    slugs: { en: 'lithuania', lt: 'lietuva' },
    market: 'LT',
    office: 'vilnius',
  },
  {
    id: 'greater-vancouver',
    slugs: { en: 'greater-vancouver', lt: 'vankuverio-regionas' },
    market: 'CA',
    office: 'vancouver',
  },
  {
    id: 'greater-toronto',
    slugs: { en: 'greater-toronto', lt: 'toronto-regionas' },
    market: 'CA',
    office: 'toronto',
  },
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
