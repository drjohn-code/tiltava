import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MethodArt } from '@/components/art/MethodArt';
import { Skyline } from '@/components/art/Skyline';
import { SystemsArt } from '@/components/art/SystemsArt';
import { WallArt } from '@/components/art/WallArt';
import { BuildSection } from '@/components/build/BuildSection';
import { Hoist } from '@/components/build/Hoist';
import { Hero } from '@/components/home/Hero';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { OfficeCard } from '@/components/offices/OfficeCard';
import { HandoverCta } from '@/components/page/HandoverCta';
import { LayerStack } from '@/components/page/LayerStack';
import { StatBand } from '@/components/page/StatBand';
import { CategoryCard } from '@/components/services/CategoryCard';
import { JsonLd } from '@/components/seo/JsonLd';
import { Button } from '@/components/ui/Button';
import { FaqList } from '@/components/ui/FaqList';
import { CATEGORIES, LOCATIONS } from '@/lib/catalogue';
import { getHome, getLocation } from '@/lib/content';
import { faqPage, graph, howTo, organization, webPage, website } from '@/lib/jsonld';
import { isLocale } from '@/lib/locales';
import type { PageStage } from '@/lib/motion/stages';
import { findOffice } from '@/lib/organization';
import { absoluteUrl, href } from '@/lib/routes';
import { buildMetadata } from '@/lib/seo';
import { LAYERS, METHOD_STEPS } from '@/lib/shared-copy';

type Props = { params: Promise<{ locale: string }> };

/** Anchor of the "How we build" section. */
const METHOD_ANCHOR = '#how-we-build';

/** The home page is one building project, 0 % → 100 % (§7.2). */
const STAGES: PageStage[] = [
  { anchor: 'survey', stage: 'survey' },
  { anchor: 'services', stage: 'foundation' },
  { anchor: 'how-we-build', stage: 'structure' },
  { anchor: 'materials', stage: 'envelope' },
  { anchor: 'technology', stage: 'systems' },
  { anchor: 'locations', stage: 'finishes' },
  { anchor: 'handover', stage: 'handover' },
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const home = getHome(locale);
  return buildMetadata({
    locale,
    page: { key: 'home' },
    title: home.title,
    description: home.description,
    ogImageKey: 'home',
  });
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const home = getHome(locale);
  const url = absoluteUrl(href(locale, 'home'));
  const steps = METHOD_STEPS[locale];
  const layers = LAYERS[locale];

  return (
    <SiteFrame locale={locale} page={{ key: 'home' }} stages={STAGES}>
      <JsonLd
        data={graph(
          organization(locale),
          website(),
          webPage({ url, name: home.title, description: home.description, locale }),
          howTo(
            url,
            home.method.h2,
            steps.map((s) => ({ name: s.name, text: s.text })),
          ),
          faqPage(url, home.faq.items),
        )}
      />
      <Hero
        content={home.hero}
        quoteHref={href(locale, 'contact')}
        methodHref={METHOD_ANCHOR}
        sceneLabels={{
          scan: t.raw('hero3d.scan') as string,
          base: t('hero3d.base'),
          columns: t('hero3d.columns'),
          dome: t('hero3d.dome'),
          done: t('hero3d.done'),
          hint: t('hero3d.hint'),
        }}
      />

      {/* 15 % · Foundation: what we build */}
      <BuildSection id="services" locale={locale} stage="foundation" labelledBy="services-title">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            <Hoist as="h2" id="services-title" cable>
              {home.services.h2}
            </Hoist>
            <Hoist as="p" className="mt-5 text-lg text-graphite">
              {home.services.intro}
            </Hoist>
          </div>
          <Hoist>
            <Button href={href(locale, 'services')} variant="secondary">
              {t('cta.allServices')}
            </Button>
          </Hoist>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {CATEGORIES.map((c) => (
            <CategoryCard key={c.id} locale={locale} category={c.id} />
          ))}
        </div>
      </BuildSection>

      {/* 35 % · Structure: how we build */}
      <BuildSection
        id="how-we-build"
        locale={locale}
        stage="structure"
        tone="dark"
        mode="scrub"
        steps={steps.length}
        pin={3}
        labelledBy="method-title"
        innerClassName="lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:py-12"
      >
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <Hoist as="h2" id="method-title" cable>
              {home.method.h2}
            </Hoist>
            <Hoist as="p" className="mt-4 text-mist">
              {home.method.intro}
            </Hoist>
            <Hoist as="ol" className="mt-6 grid gap-1">
              {steps.map((step, i) => (
                <li key={step.name} data-build-step="" className="method-list__item py-1.5 pl-4">
                  <p className="flex items-baseline gap-3">
                    <span className="mono-label text-amber">{String(i + 1).padStart(2, '0')}</span>
                    <span className="method-list__name font-semibold text-mist">{step.name}</span>
                  </p>
                  <p className="method-list__text mt-0.5 text-small text-mist">{step.text}</p>
                </li>
              ))}
            </Hoist>
          </div>
          <div className="lg:col-span-7 lg:self-center">
            <Hoist>
              <MethodArt names={steps.map((s) => s.name)} tag={t('art.asBuilt')} />
            </Hoist>
            <Hoist className="mt-6">
              <Button href={href(locale, 'technology')} variant="secondary" tone="dark">
                {home.method.cta}
              </Button>
            </Hoist>
          </div>
        </div>
      </BuildSection>

      {/* 55 % · Envelope: materials, layer by layer */}
      <BuildSection
        id="materials"
        locale={locale}
        stage="envelope"
        density="dense"
        labelledBy="materials-title"
      >
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Hoist as="h2" id="materials-title" cable>
              {home.materials.h2}
            </Hoist>
            <Hoist as="p" className="mt-5 text-lg text-graphite">
              {home.materials.body}
            </Hoist>
            <Hoist className="mt-8">
              <Button href={href(locale, 'materials')} variant="secondary">
                {home.materials.cta}
              </Button>
            </Hoist>
          </div>
          <div className="wall-scope grid gap-8 lg:col-span-7">
            <Hoist>
              <WallArt />
            </Hoist>
            <LayerStack layers={layers} />
          </div>
        </div>
      </BuildSection>

      {/* 70 % · Systems: technology and AI */}
      <BuildSection
        id="technology"
        locale={locale}
        stage="systems"
        tone="dark"
        density="light"
        labelledBy="technology-title"
      >
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Hoist as="h2" id="technology-title" cable>
              {home.technology.h2}
            </Hoist>
            <Hoist as="p" className="mt-5 text-lg text-mist">
              {home.technology.body}
            </Hoist>
            <Hoist className="mt-8">
              <Button href={href(locale, 'technology')} variant="secondary" tone="dark">
                {home.technology.cta}
              </Button>
            </Hoist>
          </div>
          <Hoist className="lg:col-span-6">
            <SystemsArt
              legend={{ water: t('art.water'), air: t('art.air'), power: t('art.power') }}
            />
          </Hoist>
        </div>
        <div className="mt-12">
          <StatBand stats={home.technology.stats} />
        </div>
      </BuildSection>

      {/* 85 % · Finishes: where we build */}
      <BuildSection id="locations" locale={locale} stage="finishes" labelledBy="locations-title">
        <div className="max-w-3xl">
          <Hoist as="h2" id="locations-title" cable>
            {home.locations.h2}
          </Hoist>
          <Hoist as="p" className="mt-5 text-lg text-graphite">
            {home.locations.intro}
          </Hoist>
        </div>
        <Hoist className="mt-10">
          <Skyline locale={locale} uid="sky-home" />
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

      {/* FAQ, before the final CTA (§8.2) */}
      <BuildSection
        id="faq"
        locale={locale}
        stage="finishes"
        percent={92}
        density="light"
        label={false}
        labelledBy="faq-title"
        className="border-t border-lime-2"
      >
        <div className="grid gap-10 lg:grid-cols-12">
          <Hoist as="h2" id="faq-title" cable className="lg:col-span-4">
            {home.faq.h2}
          </Hoist>
          <Hoist className="lg:col-span-8">
            <FaqList items={home.faq.items} />
          </Hoist>
        </div>
      </BuildSection>

      <HandoverCta
        locale={locale}
        title={home.handover.h2}
        body={home.handover.body}
        typesLabel={home.handover.typesLabel}
        withTypes
      />
    </SiteFrame>
  );
}
