import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { Hero } from '@/components/home/Hero';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { JsonLd } from '@/components/seo/JsonLd';
import { getHome } from '@/lib/content';
import { graph, organization, webPage, website } from '@/lib/jsonld';
import { isLocale } from '@/lib/locales';
import { absoluteUrl, href } from '@/lib/routes';
import { buildMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };

/** Anchor of the "How we build" section (added in Phase 3). */
const METHOD_ANCHOR = '#how-we-build';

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
  const home = getHome(locale);
  const url = absoluteUrl(href(locale, 'home'));

  return (
    <SiteFrame locale={locale} page={{ key: 'home' }}>
      <JsonLd
        data={graph(
          organization(locale),
          website(),
          webPage({ url, name: home.title, description: home.description, locale }),
        )}
      />
      <Hero
        content={home.hero}
        quoteHref={href(locale, 'contact')}
        methodHref={METHOD_ANCHOR}
      />
    </SiteFrame>
  );
}
