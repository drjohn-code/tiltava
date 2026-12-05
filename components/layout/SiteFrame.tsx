import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import { otherLocale, type Locale } from '@/lib/locales';
import { alternatesFor, type PageRef } from '@/lib/routes';
import { Footer } from './Footer';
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
  children,
}: {
  locale: Locale;
  /** null for pages without a counterpart (e.g. 404): the switch goes to the other home page. */
  page: PageRef | null;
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
