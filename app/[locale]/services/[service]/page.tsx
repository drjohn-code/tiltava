import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { BuildSection } from '@/components/build/BuildSection';
import { Hoist } from '@/components/build/Hoist';
import { IsoIcon } from '@/components/iso/IsoIcon';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { MdxContent } from '@/components/mdx/MdxContent';
import { HandoverCta, quoteHref } from '@/components/page/HandoverCta';
import { MethodSteps } from '@/components/page/MethodSteps';
import { PageHero } from '@/components/page/PageHero';
import { ServiceCard } from '@/components/services/ServiceCard';
import { JsonLd } from '@/components/seo/JsonLd';
import { Button } from '@/components/ui/Button';
import { FaqList } from '@/components/ui/FaqList';
import { SERVICES, findBySlug } from '@/lib/catalogue';
import { getService } from '@/lib/content';
import { faqPage, innerPageGraph, service as serviceNode } from '@/lib/jsonld';
import { isLocale, locales, type Locale } from '@/lib/locales';
import type { PageStage } from '@/lib/motion/stages';
import { crumbs as buildCrumbs } from '@/lib/page-context';
import { absoluteUrl, href, pathFor } from '@/lib/routes';
import { buildMetadata } from '@/lib/seo';
import { categoryAnchor, serviceLinksIn } from '@/lib/services';
import { METHOD_STEPS } from '@/lib/shared-copy';

type Props = { params: Promise<{ locale: string; service: string }> };

/** Only services with copy in that language are built; any other slug is the global 404. */
export const dynamicParams = false;

export function generateStaticParams({ params }: { params: { locale: string } }) {
  const list = isLocale(params.locale) ? [params.locale] : locales;
  return list.flatMap((locale) =>
    SERVICES.filter((s) => s.slugs[locale] && getService(locale, s.id)).map((s) => ({
      locale,
      service: s.slugs[locale]!,
    })),
  );
}

const STAGES: PageStage[] = [
  { anchor: 'survey', stage: 'survey' },
  { anchor: 'included', stage: 'foundation' },
  { anchor: 'details', stage: 'structure' },
  { anchor: 'method', stage: 'systems' },
  { anchor: 'faq', stage: 'finishes' },
  { anchor: 'handover', stage: 'handover' },
];

function load(locale: string, slug: string) {
  if (!isLocale(locale)) notFound();
  const entry = findBySlug(SERVICES, locale, slug);
  const doc = entry ? getService(locale, entry.id) : null;
  if (!entry || !doc) notFound();
  return { locale: locale as Locale, entry, doc };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await params;
  const { locale, entry, doc } = load(p.locale, p.service);
  return buildMetadata({
    locale,
    page: { key: 'service', id: entry.id },
    title: doc.title,
    description: doc.description,
    ogImageKey: `service-${entry.id}`,
  });
}

export default async function ServicePage({ params }: Props) {
  const p = await params;
  const { locale, entry, doc } = load(p.locale, p.service);
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const path = pathFor(locale, { key: 'service', id: entry.id });
  const url = absoluteUrl(path);
  const crumbs = await buildCrumbs(locale, [
    { name: t('nav.services'), path: href(locale, 'services') },
    { name: doc.h1, path },
  ]);
  const steps = METHOD_STEPS[locale];
  const related = serviceLinksIn(locale, entry.category).filter((s) => s.id !== entry.id);
  const areaServed = entry.markets.flatMap((m) =>
    m === 'CA' ? ['Greater Vancouver', 'Greater Toronto Area'] : ['Lithuania'],
  );

  return (
    <SiteFrame locale={locale} page={{ key: 'service', id: entry.id }} stages={STAGES}>
      <JsonLd
        data={innerPageGraph({
          locale,
          url,
          name: doc.title,
          description: doc.description,
          crumbs,
          dateModified: doc.updated,
          extra: [
            serviceNode({
              url,
              name: doc.h1,
              description: doc.description,
              serviceType: t(`categories.${entry.category}.name`),
              areaServed,
            }),
            faqPage(url, doc.faq),
          ],
        })}
      />
      <PageHero
        crumbs={crumbs}
        breadcrumbLabel={t('breadcrumbs.label')}
        eyebrow={t(`categories.${entry.category}.name`)}
        title={doc.h1}
        lead={doc.lead}
        aside={
          <IsoIcon
            category={entry.category}
            className="mx-auto hidden h-auto w-full max-w-xs lg:block"
          />
        }
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <Button href={quoteHref(locale)}>{t('cta.quote')}</Button>
          <p className="mono-label text-graphite">
            {t('common.markets')}: {entry.markets.map((m) => t(`common.${m}`)).join(' · ')}
          </p>
        </div>
      </PageHero>

      <BuildSection id="included" locale={locale} stage="foundation" labelledBy="included-title">
        <div className="grid gap-10 lg:grid-cols-12">
          <Hoist as="h2" id="included-title" cable className="lg:col-span-4">
            {t('common.included')}
          </Hoist>
          <Hoist as="ul" className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
            {doc.included.map((item) => (
              <li
                key={item}
                className="flex gap-3 rounded-card border border-lime-2 bg-white/60 p-4"
              >
                <span aria-hidden="true" className="mt-2 block size-2 shrink-0 bg-amber" />
                <span>{item}</span>
              </li>
            ))}
          </Hoist>
        </div>
      </BuildSection>

      <BuildSection
        id="details"
        locale={locale}
        stage="structure"
        density="light"
        label={false}
        className="border-t border-lime-2"
      >
        <Hoist className="prose">
          <MdxContent code={doc.mdx} />
        </Hoist>
      </BuildSection>

      <BuildSection
        id="method"
        locale={locale}
        stage="systems"
        tone="dark"
        labelledBy="method-title"
      >
        <div className="max-w-3xl">
          <Hoist as="h2" id="method-title" cable>
            {t('common.howWeDeliver')}
          </Hoist>
          <Hoist as="p" className="mt-5 text-lg text-mist">
            {t('common.howWeDeliverIntro')}
          </Hoist>
        </div>
        <div className="mt-10">
          <MethodSteps steps={steps} getLabel={t('method.getLabel')} showGet />
        </div>
        <Hoist className="mt-10">
          <Button href={href(locale, 'technology')} variant="ghost" tone="dark">
            {t('common.methodLink')} →
          </Button>
        </Hoist>
      </BuildSection>

      <BuildSection id="faq" locale={locale} stage="finishes" labelledBy="faq-title">
        <div className="grid gap-10 lg:grid-cols-12">
          <Hoist as="h2" id="faq-title" cable className="lg:col-span-4">
            {t('common.faq')}
          </Hoist>
          <Hoist className="lg:col-span-8">
            <FaqList items={doc.faq} />
          </Hoist>
        </div>
        {related.length > 0 && (
          <div className="mt-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <Hoist as="h2" className="text-h3">
                {t('common.related')}
              </Hoist>
              <Hoist>
                <Button
                  href={`${href(locale, 'services')}#${categoryAnchor(locale, entry.category)}`}
                  variant="ghost"
                >
                  {t('cta.allServices')} →
                </Button>
              </Hoist>
            </div>
            <Hoist as="ul" className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {related.slice(0, 6).map((s) => (
                <li key={s.id}>
                  <ServiceCard locale={locale} service={s} />
                </li>
              ))}
            </Hoist>
          </div>
        )}
      </BuildSection>

      <HandoverCta locale={locale} />
    </SiteFrame>
  );
}
