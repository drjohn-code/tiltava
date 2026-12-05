import type { Locale } from './locales';

/**
 * Company facts used in schema and on the site. Unconfirmed facts are `null`
 * and are left out of JSON-LD rather than published as placeholders
 * (BUILD-PROMPT §0.1). See docs/CONFIRM.md.
 */

/**
 * Canonical company description (knowledge base doc 06 §3, draft). Use the same
 * wording in Organization schema, About, Google Business Profiles and directories.
 * [CONFIRM: "design-and-build", exact regions, engineers approve all designs]
 */
export const CANONICAL_DESCRIPTION: Record<Locale, string> = {
  en: 'Tiltava is a design-and-build construction company working in Canada (Greater Vancouver and Greater Toronto) and Lithuania. It delivers residential and commercial projects, both new buildings and renovations of existing and older homes. Projects are planned with digital modelling and AI-assisted analysis, approved by engineers and built by experienced trades.',
  lt: 'Tiltava – projektavimo ir statybos įmonė, dirbanti Kanadoje (Vankuverio ir Toronto regionuose) ir Lietuvoje. Įgyvendiname gyvenamosios ir komercinės paskirties projektus: naują statybą ir esamų bei senų namų renovaciją. Projektus planuojame pasitelkę skaitmeninį modeliavimą ir dirbtinio intelekto analizę, sprendimus tvirtina inžinieriai, o statybos darbus atlieka patyrę meistrai.',
};

export const ORGANIZATION = {
  name: 'Tiltava',
  /** [CONFIRM: social and directory profiles] */
  sameAs: [] as string[],
  /** [CONFIRM: founding years per market] */
  foundingDate: null as string | null,
  areaServed: [
    { type: 'AdministrativeArea', name: 'Greater Vancouver', country: 'CA' },
    { type: 'AdministrativeArea', name: 'Greater Toronto Area', country: 'CA' },
    { type: 'Country', name: 'Lithuania', country: 'LT' },
  ],
} as const;

export interface Office {
  id: 'vancouver' | 'toronto' | 'vilnius';
  /** [CONFIRM: office name, address, phone, email, hours, coordinates] An office appears in schema only once these are set. */
  name: string | null;
  streetAddress: string | null;
  addressLocality: string;
  addressRegion: string | null;
  postalCode: string | null;
  addressCountry: 'CA' | 'LT';
  telephone: string | null;
  email: string | null;
  geo: { latitude: number; longitude: number } | null;
  /** schema.org openingHours, e.g. "Mo-Fr 08:00-17:00". */
  openingHours: string[] | null;
  areaServed: string[];
}

export const OFFICES: readonly Office[] = [
  {
    id: 'vancouver',
    name: null,
    streetAddress: null,
    addressLocality: 'Vancouver',
    addressRegion: 'BC',
    postalCode: null,
    addressCountry: 'CA',
    telephone: null,
    email: null,
    geo: null,
    openingHours: null,
    areaServed: ['Greater Vancouver'],
  },
  {
    id: 'toronto',
    name: null,
    streetAddress: null,
    addressLocality: 'Toronto',
    addressRegion: 'ON',
    postalCode: null,
    addressCountry: 'CA',
    telephone: null,
    email: null,
    geo: null,
    openingHours: null,
    areaServed: ['Greater Toronto Area'],
  },
  {
    id: 'vilnius',
    name: null,
    streetAddress: null,
    addressLocality: 'Vilnius',
    addressRegion: null,
    postalCode: null,
    addressCountry: 'LT',
    telephone: null,
    email: null,
    geo: null,
    openingHours: null,
    areaServed: ['Lithuania'],
  },
];

/** An office is publishable once its address and phone are confirmed. */
export function isOfficeConfirmed(o: Office): boolean {
  return Boolean(o.name && o.streetAddress && o.postalCode && o.telephone);
}
