import { locales, type Locale } from '@/lib/locales';

const NAMES: Record<Locale, string> = { lt: 'lietuvių kalba', en: 'English' };

/**
 * LT | EN switch. Server-rendered links, so it works without JavaScript.
 * Links to the same page in the other language, or to that language's home
 * page when this page has no translation. `data-lang-choice` lets the
 * language banner remember an explicit choice.
 */
export function LanguageSwitch({
  locale,
  alternates,
  label,
  tone = 'light',
}: {
  locale: Locale;
  alternates: Partial<Record<Locale, string>>;
  label: string;
  tone?: 'light' | 'dark';
}) {
  const muted = tone === 'light' ? 'text-graphite hover:text-steel' : 'text-mist hover:text-lime';
  const current = tone === 'light' ? 'text-steel' : 'text-lime';

  return (
    <nav aria-label={label}>
      <ul className="flex items-center mono-label">
        {locales.map((l, i) => {
          const code = l.toUpperCase();
          const target = alternates[l] ?? `/${l}`;
          return (
            <li key={l} className="flex items-center">
              {i > 0 && (
                <span aria-hidden="true" className="px-0.5 text-graphite">
                  |
                </span>
              )}
              {l === locale ? (
                <span
                  aria-current="true"
                  className={`inline-flex min-h-11 min-w-11 items-center justify-center underline decoration-amber decoration-2 underline-offset-4 ${current}`}
                >
                  {code}
                  <span className="sr-only"> – {NAMES[l]}</span>
                </span>
              ) : (
                <a
                  href={target}
                  hrefLang={l}
                  lang={l}
                  data-lang-choice={l}
                  className={`inline-flex min-h-11 min-w-11 items-center justify-center ${muted}`}
                >
                  {code}
                  <span className="sr-only"> – {NAMES[l]}</span>
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
