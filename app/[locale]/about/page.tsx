import { BuildSection } from '@/components/build/BuildSection';
import { Hoist } from '@/components/build/Hoist';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { MdxContent } from '@/components/mdx/MdxContent';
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

export const generateMetadata = staticMetadata('about');

const STAGES: PageStage[] = [
  { anchor: 'survey', stage: 'survey' },
  { anchor: 'story', stage: 'structure' },
  { anchor: 'offices', stage: 'finishes' },
  { anchor: 'handover', stage: 'handover' },
];

/** About (§8.9). */
export default async function AboutPage({ params }: LocaleParams) {
  const { locale, t, doc, url, crumbs } = await staticPage(params, 'about');

  return (
    <SiteFrame locale={locale} page={{ key: 'about' }} stages={STAGES}>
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
      <BuildSection id="story" locale={locale} stage="structure" density="light">
        <Hoist className="prose">
          <MdxContent code={doc.mdx} />
        </Hoist>
      </BuildSection>
      <BuildSection
        id="offices"
        locale={locale}
        stage="finishes"
        tone="dark"
        labelledBy="offices-title"
      >
        <Hoist as="h2" id="offices-title" cable>
          {t('offices.heading')}
        </Hoist>
        <Hoist as="ul" className="mt-10 grid gap-6 lg:grid-cols-3">
          {LOCATIONS.map((loc) => (
            <li key={loc.id}>
              <OfficeCard
                office={findOffice(loc.office)}
                locale={locale}
                tone="dark"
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
