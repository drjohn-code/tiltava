import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/lib/locales';
import { SkylineArt } from './SkylineArt';

/** The skyline drawing on a dark panel, with the three regions named in HTML. */
export async function Skyline({ locale, uid }: { locale: Locale; uid: string }) {
  const t = await getTranslations({ locale, namespace: 'offices' });
  const regions = (['vancouver', 'toronto', 'vilnius'] as const).map((id) => t(`${id}.region`));
  return (
    <div className="rounded-card bg-steel px-4 pt-6 pb-4 sm:px-8">
      <SkylineArt uid={uid} />
      <ul className="mt-3 grid grid-cols-3 gap-2 text-center mono-label text-mist">
        {regions.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </div>
  );
}
