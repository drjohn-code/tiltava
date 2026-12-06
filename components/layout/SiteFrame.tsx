import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import { BuildMeter } from '@/components/build/BuildMeter';
import { MotionRuntime } from '@/components/build/MotionRuntime';
import { otherLocale, type Locale } from '@/lib/locales';
import type { PageStage } from '@/lib/motion/stages';
import { alternatesFor, type PageRef } from '@/lib/routes';
import { Footer } from './Footer';
import { GlassLight } from './GlassLight';
import { Header } from './Header';
import { LanguageSuggestBanner } from './LanguageSuggestBanner';

/**
 * Header, main and footer for one page. Rendered by each page (not the
 * layout) because it needs the page's language versions: the LT | EN switch
 * and the language banner then link to the right page without any JavaScript.
 */
export async function SiteFrame({
  locale,
  page,
  stages,
  motion = Boolean(stages?.length),
  children,
}: {
  locale: Locale;
  /** null for pages without a counterpart (e.g. 404): the switch goes to the other home page. */
  page: PageRef | null;
  /** The page's build stages, in order: shows the Build Meter (§7.3). */
  stages?: PageStage[];
  /** Loads the motion runtime for <BuildSection>s. On by default when the page has stages. */
  motion?: boolean;
  children: ReactNode;
}) {
  const alternates = page ? alternatesFor(page) : {};
  const target = otherLocale(locale);
  const tTarget = await getTranslations({ locale: target, namespace: 'lang' });
  const suggestText = target === 'en' ? tTarget('suggestToEn') : tTarget('suggestToLt');

  return (
    <>
      <Header locale={locale} alternates={alternates} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer locale={locale} />
      {stages?.length ? <BuildMeter locale={locale} stages={stages} /> : null}
      {motion ? <MotionRuntime /> : null}
      <GlassLight />
      <LanguageSuggestBanner
        pageLocale={locale}
        targetLocale={target}
        targetHref={alternates[target] ?? `/${target}`}
        strings={{
          text: suggestText,
          switch: tTarget('switch'),
          stay: tTarget('stay'),
          close: tTarget('close'),
        }}
      />
    </>
  );
}
