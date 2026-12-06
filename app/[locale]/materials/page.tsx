import { WallArt } from '@/components/art/WallArt';
import { BuildSection } from '@/components/build/BuildSection';
import { Hoist } from '@/components/build/Hoist';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { MdxContent } from '@/components/mdx/MdxContent';
import { HandoverCta } from '@/components/page/HandoverCta';
import { LayerStack } from '@/components/page/LayerStack';
import { PageHero } from '@/components/page/PageHero';
import { JsonLd } from '@/components/seo/JsonLd';
import { FaqList } from '@/components/ui/FaqList';
import { faqPage, innerPageGraph } from '@/lib/jsonld';
import type { PageStage } from '@/lib/motion/stages';
import { staticMetadata, staticPage, type LocaleParams } from '@/lib/page-context';
import { LAYERS } from '@/lib/shared-copy';

export const generateMetadata = staticMetadata('materials');

const STAGES: PageStage[] = [
  { anchor: 'survey', stage: 'survey' },
  { anchor: 'layers', stage: 'envelope' },
  { anchor: 'details', stage: 'finishes' },
  { anchor: 'handover', stage: 'handover' },
];

/** Materials & quality (§8.7). */
export default async function MaterialsPage({ params }: LocaleParams) {
  const { locale, t, doc, url, crumbs } = await staticPage(params, 'materials');
  const layers = LAYERS[locale];
  const layersTitle = locale === 'lt' ? 'Sienos sluoksniai' : 'The wall, layer by layer';

  return (
    <SiteFrame locale={locale} page={{ key: 'materials' }} stages={STAGES}>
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
      <BuildSection
        id="layers"
        locale={locale}
        stage="envelope"
        density="dense"
        labelledBy="layers-title"
      >
        <div className="wall-scope grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Hoist as="h2" id="layers-title" cable>
              {layersTitle}
            </Hoist>
            <Hoist className="mt-8">
              <WallArt />
            </Hoist>
          </div>
          <div className="lg:col-span-7">
            <LayerStack layers={layers} />
          </div>
        </div>
      </BuildSection>
      <BuildSection
        id="details"
        locale={locale}
        stage="finishes"
        density="light"
        className="border-t border-lime-2"
      >
        <Hoist className="prose">
          <MdxContent code={doc.mdx} />
        </Hoist>
        {doc.faq && (
          <div className="mt-20 grid gap-10 lg:grid-cols-12">
            <Hoist as="h2" id="faq-title" className="lg:col-span-4">
              {t('common.faq')}
            </Hoist>
            <Hoist className="lg:col-span-8">
              <FaqList items={doc.faq} />
            </Hoist>
          </div>
        )}
      </BuildSection>
      <HandoverCta locale={locale} />
    </SiteFrame>
  );
}
