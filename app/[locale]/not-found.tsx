import { getLocale, getTranslations } from 'next-intl/server';
import { BuildSection } from '@/components/build/BuildSection';
import { stageLabelText } from '@/components/build/StageLabel';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { Button } from '@/components/ui/Button';
import { isLocale, type Locale } from '@/lib/locales';
import { href } from '@/lib/routes';

/**
 * Localized 404 (§8.1, §8.14): "This page isn't built yet." Scaffolding goes
 * up around the message and stays up, because this page isn't built. The text
 * itself never hides (hoist off), and with reduced motion or without
 * JavaScript the page shows just the message on its blueprint grid.
 */
export default async function NotFound() {
  const current = await getLocale();
  const locale: Locale = isLocale(current) ? current : 'lt';
  const t = await getTranslations({ locale });

  return (
    <SiteFrame locale={locale} page={null} motion>
      <title>{t('404.metaTitle')}</title>
      <BuildSection
        id="not-found"
        locale={locale}
        stage="survey"
        hoist={false}
        strike={false}
        density="light"
        label={`404 · ${await stageLabelText(locale, 'survey')}`}
        innerClassName="lg:py-32"
      >
        <h1 className="max-w-3xl">{t('404.title')}</h1>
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
      </BuildSection>
    </SiteFrame>
  );
}
