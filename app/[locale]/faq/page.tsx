import { BuildSection } from '@/components/build/BuildSection';
import { Hoist } from '@/components/build/Hoist';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { HandoverCta } from '@/components/page/HandoverCta';
import { PageHero } from '@/components/page/PageHero';
import { JsonLd } from '@/components/seo/JsonLd';
import { FaqList } from '@/components/ui/FaqList';
import { faqPage, innerPageGraph } from '@/lib/jsonld';
import type { PageStage } from '@/lib/motion/stages';
import { staticMetadata, staticPage, type LocaleParams } from '@/lib/page-context';

export const generateMetadata = staticMetadata('faq');

const STAGES: PageStage[] = [
  { anchor: 'survey', stage: 'survey' },
  { anchor: 'questions', stage: 'finishes' },
  { anchor: 'handover', stage: 'handover' },
];

function anchorOf(title: string) {
  return title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** FAQ (§8.12): questions grouped by topic. */
export default async function FaqPage({ params }: LocaleParams) {
  const { locale, t, doc, url, crumbs } = await staticPage(params, 'faq');
  const groups = doc.faqGroups ?? [];

  return (
    <SiteFrame locale={locale} page={{ key: 'faq' }} stages={STAGES}>
      <JsonLd
        data={innerPageGraph({
          locale,
          url,
          name: doc.title,
          description: doc.description,
          crumbs,
          dateModified: doc.updated,
          extra: [
            faqPage(
              url,
              groups.flatMap((g) => g.items),
            ),
          ],
        })}
      />
      <PageHero
        crumbs={crumbs}
        breadcrumbLabel={t('breadcrumbs.label')}
        title={doc.h1}
        lead={doc.lead}
      >
        <nav aria-label={t('common.onThisPage')}>
          <ul className="flex flex-wrap gap-2">
            {groups.map((g) => (
              <li key={g.title}>
                <a
                  href={`#${anchorOf(g.title)}`}
                  className="inline-flex min-h-11 items-center rounded-tag border border-steel/25 bg-white/60 px-4 font-medium hover:border-amber"
                >
                  {g.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHero>
      <BuildSection
        id="questions"
        locale={locale}
        stage="finishes"
        label={false}
        innerClassName="grid gap-16"
      >
        {groups.map((g) => (
          <section
            key={g.title}
            id={anchorOf(g.title)}
            aria-labelledby={`${anchorOf(g.title)}-title`}
            className="grid scroll-mt-28 gap-8 lg:grid-cols-12"
          >
            <Hoist as="h2" id={`${anchorOf(g.title)}-title`} className="text-h3 lg:col-span-4">
              {g.title}
            </Hoist>
            <Hoist className="lg:col-span-8">
              <FaqList items={g.items} />
            </Hoist>
          </section>
        ))}
      </BuildSection>
      <HandoverCta locale={locale} />
    </SiteFrame>
  );
}
