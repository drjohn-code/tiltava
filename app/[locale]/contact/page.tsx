import { BuildSection } from '@/components/build/BuildSection';
import { Hoist } from '@/components/build/Hoist';
import { QuoteForm, type QuoteFormStrings } from '@/components/contact/QuoteForm';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { OfficeCard } from '@/components/offices/OfficeCard';
import { PROJECT_TYPES } from '@/components/page/HandoverCta';
import { PageHero } from '@/components/page/PageHero';
import { JsonLd } from '@/components/seo/JsonLd';
import { LOCATIONS } from '@/lib/catalogue';
import { generalContractor, innerPageGraph } from '@/lib/jsonld';
import type { PageStage } from '@/lib/motion/stages';
import { OFFICES, findOffice } from '@/lib/organization';
import { staticMetadata, staticPage, type LocaleParams } from '@/lib/page-context';
import { href } from '@/lib/routes';

export const generateMetadata = staticMetadata('contact');

const STAGES: PageStage[] = [
  { anchor: 'survey', stage: 'survey' },
  { anchor: 'quote-form', stage: 'handover' },
];

const FORM_KEYS = [
  'heading',
  'type',
  'country',
  'city',
  'name',
  'email',
  'phone',
  'phoneHint',
  'message',
  'messageHint',
  'consentBefore',
  'privacyLink',
  'submit',
  'sending',
  'select',
  'required',
  'errRequired',
  'errEmail',
  'errConsent',
  'errSummary',
  'success',
  'failed',
] as const;

/** Contact / Get a quote (§8.13): the form, and the three offices. */
export default async function ContactPage({ params }: LocaleParams) {
  const { locale, t, doc, url, crumbs } = await staticPage(params, 'contact');
  const strings = {
    ...Object.fromEntries(FORM_KEYS.map((k) => [k, t(`form.${k}`)])),
    countryCA: t('offices.vancouver.country'),
    countryLT: t('offices.vilnius.country'),
  } as QuoteFormStrings;
  // Lithuanian visitors see the Vilnius office first; English visitors, Canada.
  const order = locale === 'lt' ? LOCATIONS : [...LOCATIONS.slice(1), LOCATIONS[0]!];

  return (
    <SiteFrame locale={locale} page={{ key: 'contact' }} stages={STAGES}>
      <JsonLd
        data={innerPageGraph({
          locale,
          url,
          name: doc.title,
          description: doc.description,
          crumbs,
          dateModified: doc.updated,
          extra: OFFICES.map(generalContractor),
        })}
      />
      <PageHero
        crumbs={crumbs}
        breadcrumbLabel={t('breadcrumbs.label')}
        title={doc.h1}
        lead={doc.lead}
      />
      <BuildSection
        id="quote-form"
        locale={locale}
        stage="handover"
        hoist={false}
        innerClassName="grid gap-12 lg:grid-cols-12"
      >
        <div className="lg:col-span-7">
          {/* Results of the form when it was sent without JavaScript. */}
          <p
            id="lead-sent"
            role="status"
            className="target-note mb-6 rounded-card border-2 border-success bg-white p-4 font-semibold"
          >
            {t('form.success')}
          </p>
          <p
            id="lead-failed"
            role="alert"
            className="target-note mb-6 rounded-card border-2 border-error bg-white p-4 font-semibold"
          >
            {t('form.failed')}
          </p>
          <div className="rounded-card border border-lime-2 bg-white/80 p-6 shadow-iso sm:p-8">
            <QuoteForm
              locale={locale}
              strings={strings}
              types={PROJECT_TYPES.map((value) => ({ value, label: t(`projectTypes.${value}`) }))}
              privacyHref={href(locale, 'privacy')}
            />
          </div>
        </div>
        <div className="lg:col-span-5">
          <Hoist as="h2" className="text-h3">
            {t('offices.heading')}
          </Hoist>
          <ul className="mt-6 grid gap-5">
            {order.map((loc) => (
              <li key={loc.id}>
                <OfficeCard office={findOffice(loc.office)} locale={locale} />
              </li>
            ))}
          </ul>
        </div>
      </BuildSection>
    </SiteFrame>
  );
}
