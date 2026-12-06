import { getTranslations } from 'next-intl/server';
import { Hoist } from '@/components/build/Hoist';
import { IsoIcon } from '@/components/iso/IsoIcon';
import { SiteLink as Link } from '@/components/ui/SiteLink';
import type { CategoryId } from '@/lib/catalogue';
import type { Locale } from '@/lib/locales';
import { href } from '@/lib/routes';
import { categoryAnchor, serviceLinksIn } from '@/lib/services';

/**
 * A service category on the home page: icon, name, what it covers and every
 * service in it, each linking to its full page. The heading links to the
 * category's section of the services hub.
 */
export async function CategoryCard({ locale, category }: { locale: Locale; category: CategoryId }) {
  const t = await getTranslations({ locale, namespace: 'categories' });
  const services = serviceLinksIn(locale, category);
  const hubHref = `${href(locale, 'services')}#${categoryAnchor(locale, category)}`;
  const name = t(`${category}.name`);

  return (
    <Hoist
      as="article"
      className="card-lift flex h-full flex-col rounded-card border border-lime-2 bg-white/70 p-6 shadow-iso"
    >
      <IsoIcon category={category} className="h-24 w-auto self-start" />
      <h3 className="mt-4 text-h3">
        <Link
          href={hubHref}
          className="decoration-amber decoration-2 underline-offset-4 hover:underline"
        >
          {name}
        </Link>
      </h3>
      <p className="mt-3 text-graphite">{t(`${category}.intro`)}</p>
      <ul className="mt-5 grid gap-1 border-t border-lime-2 pt-4">
        {services.map((s) => (
          <li key={s.id}>
            <Link
              href={s.href}
              className="group inline-flex min-h-10 items-center gap-2 font-medium text-steel"
            >
              <span
                aria-hidden="true"
                className="text-amber-lo transition-transform group-hover:translate-x-0.5"
              >
                →
              </span>
              <span className="decoration-amber decoration-2 underline-offset-4 group-hover:underline">
                {s.name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-auto pt-5 mono-label text-graphite">
        {t('count', { count: services.length })}
      </p>
    </Hoist>
  );
}
