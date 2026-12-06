import { BuildSection } from '@/components/build/BuildSection';
import { Hoist } from '@/components/build/Hoist';
import { IsoIcon } from '@/components/iso/IsoIcon';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { HandoverCta } from '@/components/page/HandoverCta';
import { PageHero } from '@/components/page/PageHero';
import { ServiceCard } from '@/components/services/ServiceCard';
import { JsonLd } from '@/components/seo/JsonLd';
import { CATEGORIES } from '@/lib/catalogue';
import { innerPageGraph } from '@/lib/jsonld';
import type { PageStage } from '@/lib/motion/stages';
import { staticMetadata, staticPage, type LocaleParams } from '@/lib/page-context';
import { categoryAnchor, serviceLinksIn } from '@/lib/services';

export const generateMetadata = staticMetadata('services');

const STAGES: PageStage[] = [
  { anchor: 'survey', stage: 'survey' },
  { anchor: 'catalogue', stage: 'foundation' },
  { anchor: 'handover', stage: 'handover' },
];

/** Services hub (§8.3): every service, grouped by category. */
export default async function ServicesPage({ params }: LocaleParams) {
  const { locale, t, doc, url, crumbs } = await staticPage(params, 'services');

  return (
    <SiteFrame locale={locale} page={{ key: 'services' }} stages={STAGES}>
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
      >
        <nav aria-label={t('categories.heading')}>
          <ul className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <li key={c.id}>
                <a
                  href={`#${categoryAnchor(locale, c.id)}`}
                  className="inline-flex min-h-11 items-center rounded-tag border border-steel/25 bg-white/60 px-4 font-medium hover:border-amber"
                >
                  {t(`categories.${c.id}.name`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHero>

      <BuildSection
        id="catalogue"
        locale={locale}
        stage="foundation"
        label={false}
        innerClassName="grid gap-20"
      >
        {CATEGORIES.map((c) => {
          const services = serviceLinksIn(locale, c.id);
          const anchor = categoryAnchor(locale, c.id);
          return (
            <section
              key={c.id}
              id={anchor}
              aria-labelledby={`${anchor}-title`}
              className="scroll-mt-28"
            >
              <div className="grid items-end gap-6 md:grid-cols-[auto_1fr]">
                <IsoIcon category={c.id} className="h-20 w-auto" />
                <div className="max-w-3xl">
                  <Hoist as="h2" id={`${anchor}-title`}>
                    {t(`categories.${c.id}.name`)}
                  </Hoist>
                  <Hoist as="p" className="mt-3 text-lg text-graphite">
                    {t(`categories.${c.id}.intro`)}
                  </Hoist>
                </div>
              </div>
              <Hoist as="ul" className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {services.map((s) => (
                  <li key={s.id}>
                    <ServiceCard locale={locale} service={s} />
                  </li>
                ))}
              </Hoist>
            </section>
          );
        })}
      </BuildSection>

      <HandoverCta locale={locale} />
    </SiteFrame>
  );
}
