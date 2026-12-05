import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { MdxContent } from '@/components/mdx/MdxContent';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { getPage } from '@/lib/content';
import { breadcrumbList, graph, organization, webPage, website } from '@/lib/jsonld';
import { isLocale, type Locale } from '@/lib/locales';
import { absoluteUrl, href } from '@/lib/routes';
import { buildMetadata } from '@/lib/seo';

type LegalKey = 'privacy' | 'cookies' | 'terms';
type Props = { params: Promise<{ locale: string }> };

function load(locale: string, key: LegalKey) {
  if (!isLocale(locale)) notFound();
  const doc = getPage(locale, key);
  if (!doc) notFound();
  return { locale, doc };
}

export function formatDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'lt' ? 'lt-LT' : 'en-CA', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`));
}

export function legalMetadata(key: LegalKey) {
  return async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale, doc } = load((await params).locale, key);
    return buildMetadata({
      locale,
      page: { key },
      title: doc.title,
      description: doc.description,
      ogImageKey: key,
    });
  };
}

export function legalPage(key: LegalKey) {
  return async function LegalPage({ params }: Props) {
    const { locale, doc } = load((await params).locale, key);
    setRequestLocale(locale);
    const t = await getTranslations({ locale });
    const url = absoluteUrl(href(locale, key));
    const crumbs = [
      { name: t('breadcrumbs.home'), url: absoluteUrl(href(locale, 'home')) },
      { name: doc.h1, url },
    ];

    return (
      <SiteFrame locale={locale} page={{ key }}>
        <JsonLd
          data={graph(
            organization(locale),
            website(),
            webPage({
              url,
              name: doc.title,
              description: doc.description,
              locale,
              hasBreadcrumb: true,
              dateModified: doc.updated,
            }),
            breadcrumbList(url, crumbs),
          )}
        />
        <div className="blueprint-grid">
          <article className="container-site py-12 lg:py-20">
            <Breadcrumbs items={crumbs} label={t('breadcrumbs.label')} />
            <header className="mt-8 max-w-[72ch]">
              <h1>{doc.h1}</h1>
              {doc.lead && <p className="mt-6 text-lg text-graphite">{doc.lead}</p>}
              <p className="mono-label mt-6 text-graphite">
                {t('article.updated')}:{' '}
                <time dateTime={doc.updated}>{formatDate(doc.updated, locale)}</time>
              </p>
            </header>
            <div className="prose mt-10 rounded-card bg-lime">
              <MdxContent code={doc.mdx} />
            </div>
          </article>
        </div>
      </SiteFrame>
    );
  };
}
