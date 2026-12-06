import { ConstructionField } from '@/components/art/ConstructionField';
import { SiteLink as Link } from '@/components/ui/SiteLink';
import { getTranslations } from 'next-intl/server';
import { Logo } from '@/components/ui/Logo';
import { addressLines } from '@/components/offices/OfficeCard';
import type { Locale } from '@/lib/locales';
import { OFFICES, telHref } from '@/lib/organization';
import { FOOTER_NAV, LEGAL_NAV, href } from '@/lib/routes';

/** Anchor on the cookie policy page; the consent banner intercepts the click when JS runs. */
export const COOKIE_SETTINGS_ANCHOR: Record<Locale, string> = { lt: 'nustatymai', en: 'settings' };

const link =
  'inline-flex min-h-11 items-center text-lime underline-offset-4 decoration-amber decoration-2 hover:underline';

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale });
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer relative isolate text-lime">
      <ConstructionField seed="footer" count={10} />
      <div className="container-site grid gap-12 py-16 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-3">
          <Logo variant="dark" layout="stacked" symbolClassName="h-16" />
          <p className="mt-6 max-w-xs text-mist">{t('footer.tagline')}</p>
        </div>

        <section aria-labelledby="footer-offices" className="lg:col-span-4">
          <h2 id="footer-offices" className="mono-label text-mist">
            {t('footer.officesHeading')}
          </h2>
          <ul className="mt-3 grid gap-5 sm:grid-cols-3 lg:grid-cols-1">
            {OFFICES.map((office) => (
              <li key={office.id}>
                <p className="font-semibold">{t(`offices.${office.id}.city`)}</p>
                <address className="text-small text-mist not-italic">
                  {addressLines(office, t(`offices.${office.id}.country`))
                    .slice(0, 2)
                    .map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                </address>
                {office.telephone && (
                  <a href={telHref(office.telephone)} className={link}>
                    {office.telephone}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>

        <nav aria-labelledby="footer-site" className="lg:col-span-3">
          <h2 id="footer-site" className="mono-label text-mist">
            {t('footer.siteHeading')}
          </h2>
          <ul className="mt-3 grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-1">
            {FOOTER_NAV.map((key) => (
              <li key={key}>
                <Link href={href(locale, key)} className={link}>
                  {t(`nav.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="footer-legal" className="lg:col-span-2">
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
      <div className="border-t border-white/10">
        <div className="container-site py-6">
          <p className="text-small text-mist">{t('footer.rights', { year })}</p>
        </div>
      </div>
    </footer>
  );
}
