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
    <article className="glass card-lift flex h-full flex-col p-6">
      <Heading className="text-xl leading-snug">
        <Link href={service.href} className="after:absolute after:inset-0 after:content-['']">
          {service.name}
        </Link>
      </Heading>
      <p className="mt-3 text-mist">{service.summary}</p>
      <p className="mt-auto flex items-center justify-between gap-4 pt-5">
        <span className="mono-label text-mist">
          {service.entry.markets.map((m) => t(m)).join(' · ')}
        </span>
        <span aria-hidden="true" className="font-semibold text-amber">
          →
        </span>
      </p>
    </article>
  );
}
