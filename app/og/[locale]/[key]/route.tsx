import { notFound } from 'next/navigation';
import { getHome, getPage } from '@/lib/content';
import { isLocale, locales } from '@/lib/locales';
import { renderOgImage } from '@/lib/og';
import { liveStaticKeys } from '@/lib/routes';

/** /og/<locale>/<page>.png: one image per page and language, generated at build time. */
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    liveStaticKeys().map((key) => ({ locale, key: `${key}.png` })),
  );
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
  const page = getPage(locale, key);
  if (!page) notFound();
  return renderOgImage({ title: page.h1, label: page.ogLabel });
}
