import { SiteLink as Link } from '@/components/ui/SiteLink';
import { getTranslations } from 'next-intl/server';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import type { Locale } from '@/lib/locales';
import { MAIN_NAV, href } from '@/lib/routes';
import { LanguageSwitch } from './LanguageSwitch';

const MOBILE_NAV_ID = 'mobile-nav';

/**
 * Sticky header. It condenses on scroll with CSS scroll-driven animation
 * (globals.css), and the mobile menu is a native popover, so neither needs
 * JavaScript.
 */
export async function Header({
  locale,
  alternates,
}: {
  locale: Locale;
  alternates: Partial<Record<Locale, string>>;
}) {
  const t = await getTranslations({ locale });
  const desktopNav = MAIN_NAV.filter((k) => k !== 'contact');

  return (
    <header className="site-header">
      <div className="container-site flex h-full items-center justify-between gap-4">
        <Link
          href={href(locale, 'home')}
          aria-label={t('a11y.homeLink')}
          className="site-header__logo inline-flex min-h-11 items-center"
        >
          <Logo variant="light" layout="horizontal" symbolClassName="h-8 lg:h-9" />
        </Link>

        <nav aria-label={t('a11y.mainNav')} className="hidden xl:block">
          <ul className="flex items-center">
            {desktopNav.map((key) => (
              <li key={key}>
                <Link
                  href={href(locale, key)}
                  className="inline-flex min-h-11 items-center px-3 text-[0.95rem] font-medium text-steel decoration-amber decoration-2 underline-offset-[6px] hover:underline"
                >
                  {t(`nav.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSwitch locale={locale} alternates={alternates} label={t('lang.label')} />
          <div className="hidden sm:block">
            <Button href={href(locale, 'contact')}>{t('cta.quote')}</Button>
          </div>
          <button
            type="button"
            popoverTarget={MOBILE_NAV_ID}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-tag px-2 font-medium text-steel xl:hidden"
          >
            <MenuIcon />
            <span className="sr-only sm:not-sr-only">{t('a11y.menuOpen')}</span>
          </button>
        </div>
      </div>

      <div
        id={MOBILE_NAV_ID}
        popover="auto"
        role="dialog"
        aria-label={t('a11y.mainNav')}
        className="mobile-nav"
      >
        <div className="container-site flex h-(--header-h) items-center justify-between">
          <Logo variant="dark" layout="horizontal" symbolClassName="h-8" />
          <button
            type="button"
            popoverTarget={MOBILE_NAV_ID}
            popoverTargetAction="hide"
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-tag px-2 font-medium text-lime"
          >
            <CloseIcon />
            <span className="sr-only sm:not-sr-only">{t('a11y.menuClose')}</span>
          </button>
        </div>
        <nav aria-label={t('a11y.mainNav')} className="container-site pt-6 pb-10">
          <ol className="divide-y divide-steel-3 border-y border-steel-3">
            {MAIN_NAV.map((key, i) => (
              <li key={key}>
                <Link
                  href={href(locale, key)}
                  className="flex min-h-14 items-baseline gap-4 py-3 font-display text-2xl font-semibold [font-stretch:112%] hover:text-amber"
                >
                  <span aria-hidden="true" className="mono-label text-amber">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {t(`nav.${key}`)}
                </Link>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <LanguageSwitch
              locale={locale}
              alternates={alternates}
              label={t('lang.label')}
              tone="dark"
            />
            <Button href={href(locale, 'contact')} tone="dark">
              {t('cta.quote')}
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}

function MenuIcon() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none">
      <path d="M3 6h16M3 11h16M3 16h10" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none">
      <path d="M5 5l12 12M17 5L5 17" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
