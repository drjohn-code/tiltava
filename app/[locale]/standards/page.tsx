import { BuildSection } from '@/components/build/BuildSection';
import { Hoist } from '@/components/build/Hoist';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { MdxContent } from '@/components/mdx/MdxContent';
import { HandoverCta } from '@/components/page/HandoverCta';
import { PageHero } from '@/components/page/PageHero';
import { JsonLd } from '@/components/seo/JsonLd';
import { FaqList } from '@/components/ui/FaqList';
import { faqPage, innerPageGraph } from '@/lib/jsonld';
import type { PageStage } from '@/lib/motion/stages';
import { staticMetadata, staticPage, type LocaleParams } from '@/lib/page-context';

export const generateMetadata = staticMetadata('standards');

const STAGES: PageStage[] = [
  { anchor: 'survey', stage: 'survey' },
  { anchor: 'codes', stage: 'structure' },
  { anchor: 'faq', stage: 'finishes' },
  { anchor: 'handover', stage: 'handover' },
];

/**
 * Codes, energy standards, warranties and contracts in each market. Every
 * statement is about the market (what the law requires), not a claim about
 * Tiltava's own licences, which wait for docs/CONFIRM.md item 21.
 */
export default async function StandardsPage({ params }: LocaleParams) {
  const { locale, t, doc, url, crumbs } = await staticPage(params, 'standards');

  return (
    <SiteFrame locale={locale} page={{ key: 'standards' }} stages={STAGES}>
      <JsonLd
        data={innerPageGraph({
          locale,
          url,
          name: doc.title,
          description: doc.description,
          crumbs,
          dateModified: doc.updated,
          extra: [doc.faq ? faqPage(url, doc.faq) : null],
        })}
      />
      <PageHero
        crumbs={crumbs}
        breadcrumbLabel={t('breadcrumbs.label')}
        title={doc.h1}
        lead={doc.lead}
      />
      <BuildSection id="codes" locale={locale} stage="structure" density="light">
        <Hoist className="prose">
          <MdxContent code={doc.mdx} />
        </Hoist>
      </BuildSection>
      {doc.faq && (
        <BuildSection
          id="faq"
          locale={locale}
          stage="finishes"
          labelledBy="faq-title"
          className="border-t border-lime-2"
        >
          <div className="grid gap-10 lg:grid-cols-12">
            <Hoist as="h2" id="faq-title" cable className="lg:col-span-4">
              {t('common.faq')}
            </Hoist>
            <Hoist className="lg:col-span-8">
              <FaqList items={doc.faq} />
            </Hoist>
          </div>
        </BuildSection>
      )}
      <HandoverCta locale={locale} />
    </SiteFrame>
  );
}
