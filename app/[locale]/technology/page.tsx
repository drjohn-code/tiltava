import { BuildSection } from '@/components/build/BuildSection';
import { Hoist } from '@/components/build/Hoist';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { MdxContent } from '@/components/mdx/MdxContent';
import { HandoverCta } from '@/components/page/HandoverCta';
import { MethodSteps } from '@/components/page/MethodSteps';
import { PageHero } from '@/components/page/PageHero';
import { JsonLd } from '@/components/seo/JsonLd';
import { FaqList } from '@/components/ui/FaqList';
import { faqPage, howTo, innerPageGraph } from '@/lib/jsonld';
import type { PageStage } from '@/lib/motion/stages';
import { staticMetadata, staticPage, type LocaleParams } from '@/lib/page-context';
import { METHOD_STEPS } from '@/lib/shared-copy';

export const generateMetadata = staticMetadata('technology');

const STAGES: PageStage[] = [
  { anchor: 'survey', stage: 'survey' },
  { anchor: 'method', stage: 'structure' },
  { anchor: 'details', stage: 'systems' },
  { anchor: 'faq', stage: 'finishes' },
  { anchor: 'handover', stage: 'handover' },
];

/** Technology & AI (§8.6). */
export default async function TechnologyPage({ params }: LocaleParams) {
  const { locale, t, doc, url, crumbs } = await staticPage(params, 'technology');
  const steps = METHOD_STEPS[locale];

  return (
    <SiteFrame locale={locale} page={{ key: 'technology' }} stages={STAGES}>
      <JsonLd
        data={innerPageGraph({
          locale,
          url,
          name: doc.title,
          description: doc.description,
          crumbs,
          dateModified: doc.updated,
          extra: [
            howTo(
              url,
              t('method.h2'),
              steps.map((s) => ({ name: s.name, text: s.text })),
            ),
            doc.faq ? faqPage(url, doc.faq) : null,
          ],
        })}
      />
      <PageHero
        crumbs={crumbs}
        breadcrumbLabel={t('breadcrumbs.label')}
        title={doc.h1}
        lead={doc.lead}
      />
      <BuildSection
        id="method"
        locale={locale}
        stage="structure"
        tone="dark"
        labelledBy="method-title"
      >
        <Hoist as="h2" id="method-title" cable className="max-w-3xl">
          {t('method.h2')}
        </Hoist>
        <div className="mt-10">
          <MethodSteps steps={steps} getLabel={t('method.getLabel')} showGet />
        </div>
      </BuildSection>
      <BuildSection id="details" locale={locale} stage="systems" density="light">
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
