import { getTranslations } from 'next-intl/server';
import { FacadeArt } from '@/components/art/FacadeArt';
import { BuildSection } from '@/components/build/BuildSection';
import { Hoist } from '@/components/build/Hoist';
import { Button } from '@/components/ui/Button';
import { SiteLink as Link } from '@/components/ui/SiteLink';
import type { Locale } from '@/lib/locales';
import { OFFICES, telHref } from '@/lib/organization';
import { href } from '@/lib/routes';

export const PROJECT_TYPES = [
  'new-build',
  'old-building',
  'home-renovation',
  'addition',
  'roof-facade',
  'energy',
  'commercial',
  'industrial',
  'other',
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];

/** Contact page link with the project type preselected (§8.2, section 9). */
export function quoteHref(locale: Locale, type?: ProjectType): string {
  const base = href(locale, 'contact');
  return type ? `${base}?type=${type}#quote-form` : `${base}#quote-form`;
}

/**
 * Handover CTA, 100 % (§7.9): ends every page. With `withTypes`, the first
 * step of the quote form (project type) starts right here; the choice is kept
 * on the contact page.
 */
export async function HandoverCta({
  locale,
  title,
  body,
  typesLabel,
  withTypes = false,
}: {
  locale: Locale;
  title?: string;
  body?: string;
  typesLabel?: string;
  withTypes?: boolean;
}) {
  const t = await getTranslations({ locale });

  return (
    <BuildSection
      id="handover"
      locale={locale}
      stage="handover"
      tone="dark"
      labelledBy="handover-title"
    >
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Hoist as="h2" id="handover-title" cable className="max-w-3xl">
            {title ?? t('handover.h2')}
          </Hoist>
          <Hoist as="p" className="mt-6 max-w-2xl text-lg text-mist">
            {body ?? t('handover.body')}
          </Hoist>
          {withTypes ? (
            <Hoist className="mt-8">
              <p id="handover-types" className="mono-label text-mist">
                {typesLabel}
              </p>
              <ul aria-labelledby="handover-types" className="mt-4 flex flex-wrap gap-2">
                {PROJECT_TYPES.map((type) => (
                  <li key={type}>
                    <Link
                      href={quoteHref(locale, type)}
                      className="inline-flex min-h-11 items-center rounded-tag border border-steel-3 px-4 text-lime transition-colors hover:border-amber hover:bg-steel-2"
                    >
                      {t(`projectTypes.${type}`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </Hoist>
          ) : (
            <Hoist className="mt-8">
              <Button href={quoteHref(locale)} tone="dark">
                {t('handover.button')}
              </Button>
            </Hoist>
          )}
        </div>
        <div className="grid content-end gap-6 lg:col-span-5">
          <Hoist className="mx-auto w-full max-w-xs">
            <FacadeArt />
          </Hoist>
          <Hoist as="ul" className="grid gap-4">
            {OFFICES.map((office) => (
              <li
                key={office.id}
                className="flex items-baseline justify-between gap-4 border-b border-steel-3 pb-3"
              >
                <span className="mono-label text-mist">{t(`offices.${office.id}.city`)}</span>
                {office.telephone && (
                  <a
                    href={telHref(office.telephone)}
                    className="inline-flex min-h-11 items-center font-semibold text-lime underline decoration-amber decoration-2 underline-offset-4"
                  >
                    {office.telephone}
                  </a>
                )}
              </li>
            ))}
          </Hoist>
        </div>
      </div>
    </BuildSection>
  );
}
