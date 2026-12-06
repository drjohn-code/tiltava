import { Skyline } from '@/components/art/Skyline';
import { BuildSection } from '@/components/build/BuildSection';
import { Hoist } from '@/components/build/Hoist';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { OfficeCard } from '@/components/offices/OfficeCard';
import { HandoverCta } from '@/components/page/HandoverCta';
import { PageHero } from '@/components/page/PageHero';
import { JsonLd } from '@/components/seo/JsonLd';
import { LOCATIONS } from '@/lib/catalogue';
import { getLocation } from '@/lib/content';
import { innerPageGraph } from '@/lib/jsonld';
import type { PageStage } from '@/lib/motion/stages';
import { findOffice } from '@/lib/organization';
import { staticMetadata, staticPage, type LocaleParams } from '@/lib/page-context';

export const generateMetadata = staticMetadata('locations');

const STAGES: PageStage[] = [
  { anchor: 'survey', stage: 'survey' },
  { anchor: 'regions', stage: 'finishes' },
  { anchor: 'handover', stage: 'handover' },
];

/** Locations hub (§8.5): the three regions and their offices. */
export default async function LocationsPage({ params }: LocaleParams) {
  const { locale, t, doc, url, crumbs } = await staticPage(params, 'locations');

  return (
    <SiteFrame locale={locale} page={{ key: 'locations' }} stages={STAGES}>
      <JsonLd
        data={innerPageGraph({
          locale,
          url,
          name: doc.title,
          description: doc.description,
          crumbs,
          dateModified: doc.updated,
        })}
      />
      <PageHero
        crumbs={crumbs}
        breadcrumbLabel={t('breadcrumbs.label')}
        title={doc.h1}
        lead={doc.lead}
      />
      <BuildSection id="regions" locale={locale} stage="finishes" labelledBy="regions-title">
        <Hoist as="h2" id="regions-title" cable className="max-w-3xl">
          {t('offices.heading')}
        </Hoist>
        <Hoist className="mt-10">
          <Skyline locale={locale} uid="sky-hub" />
        </Hoist>
        <Hoist as="ul" className="mt-8 grid gap-6 lg:grid-cols-3">
          {LOCATIONS.map((loc) => (
            <li key={loc.id}>
              <OfficeCard
                office={findOffice(loc.office)}
                locale={locale}
                summary={getLocation(locale, loc.id)?.summary}
              />
            </li>
          ))}
        </Hoist>
      </BuildSection>
      <HandoverCta locale={locale} />
    </SiteFrame>
  );
}
