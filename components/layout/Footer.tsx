import { SiteLink as Link } from '@/components/ui/SiteLink';
import { getTranslations } from 'next-intl/server';
import { Logo } from '@/components/ui/Logo';
import type { Locale } from '@/lib/locales';
import { FOOTER_NAV, LEGAL_NAV, href } from '@/lib/routes';

/** Anchor on the cookie policy page; the consent banner intercepts the click when JS runs. */
export const COOKIE_SETTINGS_ANCHOR: Record<Locale, string> = { lt: 'nustatymai', en: 'settings' };

const link =
  'inline-flex min-h-11 items-center text-lime underline-offset-4 decoration-amber decoration-2 hover:underline';

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale });
  const year = new Date().getFullYear();

  return (
    <footer className="bg-steel text-lime">
      <div className="container-site grid gap-12 py-16 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-4">
          <Logo variant="dark" layout="stacked" symbolClassName="h-16" />
          <p className="mt-6 max-w-xs text-mist">{t('footer.tagline')}</p>
          <p className="mt-4 max-w-xs mono-label text-mist">{t('footer.markets')}</p>
        </div>

        <nav aria-labelledby="footer-site" className="lg:col-span-5">
          <h2 id="footer-site" className="mono-label text-mist">
            {t('footer.siteHeading')}
          </h2>
          <ul className="mt-3 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
            {FOOTER_NAV.map((key) => (
              <li key={key}>
                <Link href={href(locale, key)} className={link}>
                  {t(`nav.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="footer-legal" className="lg:col-span-3">
          <h2 id="footer-legal" className="mono-label text-mist">
            {t('footer.legalHeading')}
          </h2>
          <ul className="mt-3">
            {LEGAL_NAV.map((key) => (
              <li key={key}>
                <Link href={href(locale, key)} className={link}>
                  {t(`footer.${key}`)}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={`${href(locale, 'cookies')}#${COOKIE_SETTINGS_ANCHOR[locale]}`}
                data-consent-open=""
                className={link}
              >
                {t('footer.cookieSettings')}
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-steel-3">
        <div className="container-site py-6">
          <p className="text-small text-mist">{t('footer.rights', { year })}</p>
        </div>
      </div>
    </footer>
  );
}
