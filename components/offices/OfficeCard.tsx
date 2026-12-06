import { getTranslations } from 'next-intl/server';
import { SiteLink as Link } from '@/components/ui/SiteLink';
import { LOCATIONS } from '@/lib/catalogue';
import type { Locale } from '@/lib/locales';
import { telHref, type Office } from '@/lib/organization';
import { pathFor } from '@/lib/routes';

/** Postal address lines in the local format of the office's country. */
export function addressLines(office: Office, country: string): string[] {
  const locality =
    office.addressCountry === 'CA'
      ? `${office.addressLocality}, ${office.addressRegion} ${office.postalCode ?? ''}`.trim()
      : `${office.postalCode ?? ''} ${office.addressLocality}`.trim();
  return [office.streetAddress ?? '', locality, country].filter(Boolean);
}

/** Office card (§8.5, §8.13): address, click-to-call phone and hours. */
export async function OfficeCard({
  office,
  locale,
  tone = 'light',
  headingLevel = 'h3',
  showRegionLink = true,
  summary,
}: {
  office: Office;
  locale: Locale;
  tone?: 'light' | 'dark';
  headingLevel?: 'h2' | 'h3';
  showRegionLink?: boolean;
  /** Short description of the region, shown under the heading. */
  summary?: string;
}) {
  const t = await getTranslations({ locale, namespace: 'offices' });
  const Heading = headingLevel;
  const location = LOCATIONS.find((l) => l.office === office.id);
  const regionHref = location ? pathFor(locale, { key: 'location', id: location.id }) : null;
  const dark = tone === 'dark';
  const muted = dark ? 'text-mist' : 'text-graphite';
  const link = `font-semibold underline decoration-amber decoration-2 underline-offset-4 ${
    dark ? 'text-lime hover:decoration-lime' : 'text-steel hover:decoration-steel'
  }`;

  return (
    <article
      className={`flex h-full flex-col rounded-card border p-6 ${
        dark ? 'border-steel-3 bg-steel-2/60' : 'border-lime-2 bg-white/70 shadow-iso'
      }`}
    >
      {/* Amber text fails contrast on light backgrounds (§6.1). */}
      <p className={`mono-label ${dark ? 'text-amber' : 'text-graphite'}`}>
        {t(`${office.id}.region`)}
      </p>
      <Heading className="mt-2 text-h3">{t(`${office.id}.city`)}</Heading>
      {summary && <p className={`mt-3 ${muted}`}>{summary}</p>}
      <dl className="mt-5 grid gap-3">
        <div>
          <dt className={`mono-label ${muted}`}>{t('address')}</dt>
          <dd>
            <address className="not-italic">
              {addressLines(office, t(`${office.id}.country`)).map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
          </dd>
        </div>
        {office.telephone && (
          <div>
            <dt className={`mono-label ${muted}`}>{t('phone')}</dt>
            <dd>
              <a
                href={telHref(office.telephone)}
                className={`inline-flex min-h-11 items-center ${link}`}
                aria-label={`${t('call', { city: t(`${office.id}.city`) })}: ${office.telephone}`}
              >
                {office.telephone}
              </a>
            </dd>
          </div>
        )}
        <div>
          <dt className={`mono-label ${muted}`}>{t('hours')}</dt>
          <dd>{t('hoursValue')}</dd>
        </div>
      </dl>
      {showRegionLink && regionHref && (
        <p className="mt-auto pt-6">
          <Link href={regionHref} className={`inline-flex min-h-11 items-center ${link}`}>
            {t('viewRegion', { region: t(`${office.id}.region`) })} →
          </Link>
        </p>
      )}
    </article>
  );
}
