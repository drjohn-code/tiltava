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
  /**
   * true while the address and phone below are placeholders. The site shows
   * them (the client asked for placeholders on 2026-12-06), but structured
   * data leaves the office out until real details replace them.
   * [CONFIRM: office name, address, phone, email, hours, coordinates]
   */
  placeholder: boolean;
  name: string | null;
  streetAddress: string | null;
  addressLocality: string;
  addressRegion: string | null;
  postalCode: string | null;
  addressCountry: 'CA' | 'LT';
  /** Display form, e.g. "+1 604 555 0100". */
  telephone: string | null;
  email: string | null;
  geo: { latitude: number; longitude: number } | null;
  /** schema.org openingHours, e.g. "Mo-Fr 08:00-17:00". */
  openingHours: string[] | null;
  areaServed: string[];
}

/**
 * Offices. PLACEHOLDERS: the addresses and phone numbers are stand-ins until
 * the client supplies the real ones (docs/CONFIRM.md, item 2). The Canadian
 * numbers use the 555-01xx range reserved for fiction, and the Lithuanian one
 * is not a valid subscriber number, so none of them can ring a real person.
 */
export const OFFICES: readonly Office[] = [
  {
    id: 'vilnius',
    placeholder: true,
    name: 'Tiltava Vilnius',
    streetAddress: 'Gedimino pr. 20',
    addressLocality: 'Vilnius',
    addressRegion: null,
    postalCode: 'LT-01103',
    addressCountry: 'LT',
    telephone: '+370 5 000 0000',
    email: null,
    geo: null,
    openingHours: ['Mo-Fr 08:00-17:00'],
    areaServed: ['Lithuania'],
  },
  {
    id: 'vancouver',
    placeholder: true,
    name: 'Tiltava Vancouver',
    streetAddress: '1000 West Pender Street, Suite 300',
    addressLocality: 'Vancouver',
    addressRegion: 'BC',
    postalCode: 'V6E 0A1',
    addressCountry: 'CA',
    telephone: '+1 604 555 0100',
    email: null,
    geo: null,
    openingHours: ['Mo-Fr 08:00-17:00'],
    areaServed: ['Greater Vancouver'],
  },
  {
    id: 'toronto',
    placeholder: true,
    name: 'Tiltava Toronto',
    streetAddress: '200 Adelaide Street West, Suite 400',
    addressLocality: 'Toronto',
    addressRegion: 'ON',
    postalCode: 'M5H 0A1',
    addressCountry: 'CA',
    telephone: '+1 416 555 0100',
    email: null,
    geo: null,
    openingHours: ['Mo-Fr 08:00-17:00'],
    areaServed: ['Greater Toronto Area'],
  },
];

export function findOffice(id: Office['id']): Office {
  const office = OFFICES.find((o) => o.id === id);
  if (!office) throw new Error(`Unknown office ${id}`);
  return office;
}

/** `tel:` link for a display number: "+1 604 555 0100" → "tel:+16045550100". */
export function telHref(telephone: string): string {
  return `tel:${telephone.replace(/[^\d+]/g, '')}`;
}

/** An office is publishable once its address and phone are real (not placeholders). */
export function isOfficeConfirmed(o: Office): boolean {
  return Boolean(!o.placeholder && o.name && o.streetAddress && o.postalCode && o.telephone);
}
