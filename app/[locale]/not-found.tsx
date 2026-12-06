import { getLocale, getTranslations } from 'next-intl/server';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { Button } from '@/components/ui/Button';
import { isLocale, type Locale } from '@/lib/locales';
import { href } from '@/lib/routes';

/**
 * Localized 404 (§8.1, §8.14): "This page isn't built yet." The scaffold
 * animation around the message arrives with the motion system in Phase 2.
 */
export default async function NotFound() {
  const current = await getLocale();
  const locale: Locale = isLocale(current) ? current : 'lt';
  const t = await getTranslations({ locale });

  return (
    <SiteFrame locale={locale} page={null}>
      <title>{t('404.metaTitle')}</title>
      <section className="blueprint-grid">
        <div className="container-site py-20 lg:py-32">
          <p className="mono-label text-graphite">404</p>
          <h1 className="mt-4 max-w-3xl">{t('404.title')}</h1>
          <p className="mt-6 max-w-xl text-lg text-graphite">{t('404.body')}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button href={href(locale, 'home')}>{t('404.home')}</Button>
            <Button href={href(locale, 'services')} variant="secondary">
              {t('404.services')}
            </Button>
            <Button href={href(locale, 'contact')} variant="ghost">
              {t('404.contact')}
            </Button>
          </div>
        </div>
      </section>
    </SiteFrame>
  );
}
