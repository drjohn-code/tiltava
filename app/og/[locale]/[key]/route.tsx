import { notFound } from 'next/navigation';
import { LOCATIONS, SERVICES } from '@/lib/catalogue';
import { getHome, getLocation, getPage, getService } from '@/lib/content';
import { isLocale, locales } from '@/lib/locales';
import { renderOgImage } from '@/lib/og';
import { liveStaticKeys } from '@/lib/routes';

/** /og/<locale>/<page>.png: one image per page and language, generated at build time. */
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => [
    ...liveStaticKeys().map((key) => ({ locale, key: `${key}.png` })),
    ...SERVICES.filter((s) => s.slugs[locale] && getService(locale, s.id)).map((s) => ({
      locale,
      key: `service-${s.id}.png`,
    })),
    ...LOCATIONS.filter((l) => l.slugs[locale] && getLocation(locale, l.id)).map((l) => ({
      locale,
      key: `location-${l.id}.png`,
    })),
  ]);
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ locale: string; key: string }> },
) {
  const { locale, key: file } = await params;
  const key = file.replace(/\.png$/, '');
  if (!isLocale(locale)) notFound();

  if (key === 'home') {
    const home = getHome(locale);
    return renderOgImage({ title: home.hero.h1, label: home.ogLabel });
  }
  const label =
    locale === 'lt' ? 'Tiltava · Statyba ir renovacija' : 'Tiltava · Construction & renovation';
  if (key.startsWith('service-')) {
    const doc = getService(locale, key.slice('service-'.length));
    if (!doc) notFound();
    return renderOgImage({ title: doc.h1, label });
  }
  if (key.startsWith('location-')) {
    const doc = getLocation(locale, key.slice('location-'.length));
    if (!doc) notFound();
    return renderOgImage({ title: doc.h1, label });
  }
  const page = getPage(locale, key);
  if (!page) notFound();
  return renderOgImage({ title: page.h1, label: page.ogLabel });
}
