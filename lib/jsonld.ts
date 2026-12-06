/**
 * JSON-LD builders typed with schema-dts (BUILD-PROMPT §9). Each page outputs
 * one `@graph` with stable `@id`s. Builders never emit unconfirmed facts.
 */
import type {
  Article,
  BreadcrumbList,
  FAQPage,
  GeneralContractor,
  Graph,
  HowTo,
  Organization,
  Service,
  Thing,
  WebPage,
  WebSite,
} from 'schema-dts';
import type { Locale } from './locales';
import {
  CANONICAL_DESCRIPTION,
  ORGANIZATION,
  isOfficeConfirmed,
  type Office,
} from './organization';
import { SITE_NAME, SITE_URL } from './site';

export const ids = {
  organization: `${SITE_URL}/#organization`,
  website: `${SITE_URL}/#website`,
  logo: `${SITE_URL}/#logo`,
  office: (id: string) => `${SITE_URL}/#office-${id}`,
  webpage: (url: string) => `${url}#webpage`,
  breadcrumb: (url: string) => `${url}#breadcrumb`,
};

const inLanguage: Record<Locale, string> = { lt: 'lt-LT', en: 'en' };

export function organization(locale: Locale): Organization {
  return {
    '@type': 'Organization',
    '@id': ids.organization,
    name: ORGANIZATION.name,
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      '@id': ids.logo,
      url: `${SITE_URL}/brand/tiltava-logo-512.png`,
      width: '512',
      height: '512',
      caption: SITE_NAME,
    },
    description: CANONICAL_DESCRIPTION[locale],
    knowsLanguage: ['lt', 'en'],
    areaServed: ORGANIZATION.areaServed.map((a) =>
      a.type === 'Country'
        ? { '@type': 'Country', name: a.name }
        : { '@type': 'AdministrativeArea', name: a.name },
    ),
    ...(ORGANIZATION.sameAs.length ? { sameAs: [...ORGANIZATION.sameAs] } : {}),
    ...(ORGANIZATION.foundingDate ? { foundingDate: ORGANIZATION.foundingDate } : {}),
  };
}

export function website(): WebSite {
  return {
    '@type': 'WebSite',
    '@id': ids.website,
    url: SITE_URL,
    name: SITE_NAME,
    inLanguage: [inLanguage.lt, inLanguage.en],
    publisher: { '@id': ids.organization },
  };
}

export interface Crumb {
  name: string;
  url: string;
}

export function breadcrumbList(url: string, crumbs: readonly Crumb[]): BreadcrumbList {
  return {
    '@type': 'BreadcrumbList',
    '@id': ids.breadcrumb(url),
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: c.url,
    })),
  };
}

export function webPage(input: {
  url: string;
  name: string;
  description: string;
  locale: Locale;
  hasBreadcrumb?: boolean;
  dateModified?: string;
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'FAQPage';
}): WebPage {
  return {
    '@type': input.type ?? 'WebPage',
    '@id': ids.webpage(input.url),
    url: input.url,
    name: input.name,
    description: input.description,
    inLanguage: inLanguage[input.locale],
    isPartOf: { '@id': ids.website },
    about: { '@id': ids.organization },
    ...(input.hasBreadcrumb ? { breadcrumb: { '@id': ids.breadcrumb(input.url) } } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
  } as WebPage;
}

/** One GeneralContractor per office; returns null until the office's facts are confirmed. */
export function generalContractor(office: Office): GeneralContractor | null {
  if (!isOfficeConfirmed(office)) return null;
  return {
    '@type': 'GeneralContractor',
    '@id': ids.office(office.id),
    name: office.name ?? SITE_NAME,
    parentOrganization: { '@id': ids.organization },
    image: `${SITE_URL}/brand/tiltava-logo-512.png`,
    url: SITE_URL,
    telephone: office.telephone ?? undefined,
    ...(office.email ? { email: office.email } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: office.streetAddress ?? undefined,
      addressLocality: office.addressLocality,
      ...(office.addressRegion ? { addressRegion: office.addressRegion } : {}),
      postalCode: office.postalCode ?? undefined,
      addressCountry: office.addressCountry,
    },
    ...(office.geo
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: office.geo.latitude,
            longitude: office.geo.longitude,
          },
        }
      : {}),
    ...(office.openingHours ? { openingHours: office.openingHours } : {}),
    areaServed: office.areaServed.map((name) => ({ '@type': 'AdministrativeArea', name })),
  };
}

export function service(input: {
  url: string;
  name: string;
  description: string;
  serviceType: string;
  areaServed: readonly string[];
}): Service {
  return {
    '@type': 'Service',
    '@id': `${input.url}#service`,
    name: input.name,
    description: input.description,
    serviceType: input.serviceType,
    url: input.url,
    provider: { '@id': ids.organization },
    areaServed: input.areaServed.map((name) => ({ '@type': 'AdministrativeArea', name })),
  };
}

export function faqPage(url: string, items: readonly { q: string; a: string }[]): FAQPage {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: { '@type': 'Answer', text: it.a },
    })),
  };
}

export function howTo(
  url: string,
  name: string,
  steps: readonly { name: string; text: string }[],
): HowTo {
  return {
    '@type': 'HowTo',
    '@id': `${url}#howto`,
    name,
    step: steps.map((s, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
  };
}

export function article(input: {
  url: string;
  headline: string;
  description: string;
  locale: Locale;
  datePublished: string;
  dateModified: string;
  author: { name: string; jobTitle: string };
}): Article {
  return {
    '@type': 'Article',
    '@id': `${input.url}#article`,
    headline: input.headline,
    description: input.description,
    inLanguage: inLanguage[input.locale],
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    mainEntityOfPage: { '@id': ids.webpage(input.url) },
    publisher: { '@id': ids.organization },
    author: { '@type': 'Person', name: input.author.name, jobTitle: input.author.jobTitle },
  };
}

export function graph(...nodes: (Thing | null | undefined)[]): Graph {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes.filter((n): n is Exclude<Thing, string> => Boolean(n) && typeof n !== 'string'),
  };
}

/**
 * The standard graph for an inner page: Organization, WebSite, WebPage and its
 * BreadcrumbList, plus any page-specific nodes.
 */
export function innerPageGraph(input: {
  locale: Locale;
  url: string;
  name: string;
  description: string;
  crumbs: readonly Crumb[];
  dateModified?: string;
  extra?: (Thing | null | undefined)[];
}): Graph {
  return graph(
    organization(input.locale),
    website(),
    webPage({
      url: input.url,
      name: input.name,
      description: input.description,
      locale: input.locale,
      hasBreadcrumb: true,
      dateModified: input.dateModified,
    }),
    breadcrumbList(input.url, input.crumbs),
    ...(input.extra ?? []),
  );
}
