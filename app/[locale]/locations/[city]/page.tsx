import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { BuildSection } from '@/components/build/BuildSection';
import { Hoist } from '@/components/build/Hoist';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { MdxContent } from '@/components/mdx/MdxContent';
import { OfficeCard } from '@/components/offices/OfficeCard';
import { HandoverCta } from '@/components/page/HandoverCta';
import { PageHero } from '@/components/page/PageHero';
import { ServiceCard } from '@/components/services/ServiceCard';
import { JsonLd } from '@/components/seo/JsonLd';
import { FaqList } from '@/components/ui/FaqList';
import { LOCATIONS, findBySlug } from '@/lib/catalogue';
import { getLocation } from '@/lib/content';
import { faqPage, generalContractor, innerPageGraph } from '@/lib/jsonld';
import { isLocale, locales, type Locale } from '@/lib/locales';
import type { PageStage } from '@/lib/motion/stages';
import { findOffice } from '@/lib/organization';
import { crumbs as buildCrumbs } from '@/lib/page-context';
import { absoluteUrl, href, pathFor } from '@/lib/routes';
import { buildMetadata } from '@/lib/seo';
import { serviceLinksForMarket } from '@/lib/services';

type Props = { params: Promise<{ locale: string; city: string }> };

export const dynamicParams = false;

export function generateStaticParams({ params }: { params: { locale: string } }) {
  const list = isLocale(params.locale) ? [params.locale] : locales;
  return list.flatMap((locale) =>
    LOCATIONS.filter((l) => l.slugs[locale] && getLocation(locale, l.id)).map((l) => ({
      locale,
      city: l.slugs[locale]!,
    })),
  );
}

const STAGES: PageStage[] = [
  { anchor: 'survey', stage: 'survey' },
  { anchor: 'local', stage: 'structure' },
  { anchor: 'services', stage: 'finishes' },
  { anchor: 'handover', stage: 'handover' },
];

function load(locale: string, slug: string) {
  if (!isLocale(locale)) notFound();
  const entry = findBySlug(LOCATIONS, locale, slug);
  const doc = entry ? getLocation(locale, entry.id) : null;
  if (!entry || !doc) notFound();
  return { locale: locale as Locale, entry, doc };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await params;
  const { locale, entry, doc } = load(p.locale, p.city);
  return buildMetadata({
    locale,
    page: { key: 'location', id: entry.id },
    title: doc.title,
    description: doc.description,
    ogImageKey: `location-${entry.id}`,
  });
}

/** Location page (§8.5): what Tiltava does here, local rules, services, office, FAQ. */
export default async function LocationPage({ params }: Props) {
  const p = await params;
  const { locale, entry, doc } = load(p.locale, p.city);
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const path = pathFor(locale, { key: 'location', id: entry.id });
  const url = absoluteUrl(path);
  const crumbs = await buildCrumbs(locale, [
    { name: t('nav.locations'), path: href(locale, 'locations') },
    { name: t(`offices.${entry.office}.region`), path },
  ]);
  const office = findOffice(entry.office);
  const services = serviceLinksForMarket(locale, entry.market);

  return (
    <SiteFrame locale={locale} page={{ key: 'location', id: entry.id }} stages={STAGES}>
      <JsonLd
        data={innerPageGraph({
          locale,
          url,
          name: doc.title,
          description: doc.description,
          crumbs,
          dateModified: doc.updated,
          extra: [generalContractor(office), faqPage(url, doc.faq)],
        })}
      />
      <PageHero
        crumbs={crumbs}
        breadcrumbLabel={t('breadcrumbs.label')}
        eyebrow={t(`offices.${entry.office}.country`)}
        title={doc.h1}
        lead={doc.lead}
        aside={
          <OfficeCard office={office} locale={locale} headingLevel="h2" showRegionLink={false} />
        }
      />

      <BuildSection id="local" locale={locale} stage="structure" density="light">
        <Hoist className="prose">
          <MdxContent code={doc.mdx} />
        </Hoist>
      </BuildSection>

      <BuildSection
        id="services"
        locale={locale}
        stage="finishes"
        labelledBy="services-title"
        className="border-t border-lime-2"
      >
        <Hoist as="h2" id="services-title" cable>
          {t('common.servicesHere')}
        </Hoist>
        <Hoist as="ul" className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {services.map((s) => (
            <li key={s.id}>
              <ServiceCard locale={locale} service={s} />
            </li>
          ))}
        </Hoist>
        <div className="mt-20 grid gap-10 lg:grid-cols-12">
          <Hoist as="h2" id="faq-title" className="lg:col-span-4">
            {t('common.faq')}
          </Hoist>
          <Hoist className="lg:col-span-8">
            <FaqList items={doc.faq} />
          </Hoist>
        </div>
      </BuildSection>

      <HandoverCta locale={locale} />
    </SiteFrame>
  );
}
