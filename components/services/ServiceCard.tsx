import { getTranslations } from 'next-intl/server';
import { SiteLink as Link } from '@/components/ui/SiteLink';
import type { Locale } from '@/lib/locales';
import type { ServiceLink } from '@/lib/services';

/** One service: name, one-line summary and markets. The whole card is the link. */
export async function ServiceCard({
  locale,
  service,
  headingLevel = 'h3',
}: {
  locale: Locale;
  service: ServiceLink;
  headingLevel?: 'h2' | 'h3';
}) {
  const t = await getTranslations({ locale, namespace: 'common' });
  const Heading = headingLevel;
  return (
    <article className="card-lift relative flex h-full flex-col rounded-card border border-lime-2 bg-white/70 p-6 shadow-iso">
      <Heading className="text-xl leading-snug">
        <Link href={service.href} className="after:absolute after:inset-0 after:content-['']">
          {service.name}
        </Link>
      </Heading>
      <p className="mt-3 text-graphite">{service.summary}</p>
      <p className="mt-auto flex items-center justify-between gap-4 pt-5">
        <span className="mono-label text-graphite">
          {service.entry.markets.map((m) => t(m)).join(' · ')}
        </span>
        <span aria-hidden="true" className="font-semibold text-amber-lo">
          →
        </span>
      </p>
    </article>
  );
}
