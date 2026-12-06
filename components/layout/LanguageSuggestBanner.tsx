'use client';

import { useEffect, useState } from 'react';
import {
  LANG_CHOICE_KEY,
  decideFromBrowser,
  decideFromCountry,
  type Decision,
} from '@/lib/language-suggest';
import type { Locale } from '@/lib/locales';

export interface SuggestStrings {
  text: string;
  switch: string;
  stay: string;
  close: string;
}

function readChoice(): string | null {
  try {
    return window.localStorage.getItem(LANG_CHOICE_KEY);
  } catch {
    return null;
  }
}

function storeChoice(locale: Locale) {
  try {
    window.localStorage.setItem(LANG_CHOICE_KEY, locale);
  } catch {
    // Storage blocked: the banner may show again, which is harmless.
  }
}

function whenIdle(fn: () => void): () => void {
  if ('requestIdleCallback' in window) {
    const id = window.requestIdleCallback(fn, { timeout: 2000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(fn, 1);
  return () => clearTimeout(id);
}

/**
 * Suggests the other language version of this page (BUILD-PROMPT §5 with the
 * rules in lib/language-suggest.ts). It never redirects. Its text is written
 * in the suggested language.
 */
export function LanguageSuggestBanner({
  pageLocale,
  targetLocale,
  targetHref,
  strings,
}: {
  pageLocale: Locale;
  targetLocale: Locale;
  targetHref: string;
  strings: SuggestStrings;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Remember explicit choices made with the header's LT | EN switch.
    function onClick(event: MouseEvent) {
      const el =
        event.target instanceof Element ? event.target.closest('[data-lang-choice]') : null;
      const value = el?.getAttribute('data-lang-choice');
      if (value === 'lt' || value === 'en') storeChoice(value);
    }
    document.addEventListener('click', onClick);

    let cancelled = false;
    const show = (d: Decision) => {
      if (!cancelled && d.kind === 'suggest' && d.locale === targetLocale) setVisible(true);
    };

    const cancelIdle = whenIdle(() => {
      const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
      const decision = decideFromBrowser(pageLocale, languages, readChoice());
      if (decision.kind !== 'ask-country') {
        show(decision);
        return;
      }
      fetch('/api/geo', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : { country: null }))
        .then((data: { country: string | null }) =>
          show(decideFromCountry(pageLocale, data.country)),
        )
        .catch(() => {});
    });

    return () => {
      cancelled = true;
      cancelIdle();
      document.removeEventListener('click', onClick);
    };
  }, [pageLocale, targetLocale]);

  if (!visible) return null;

  function stay() {
    storeChoice(pageLocale);
    setVisible(false);
  }

  return (
    <div
      role="region"
      aria-label={strings.text}
      lang={targetLocale}
      className="fixed inset-x-3 top-[calc(var(--header-h)+0.75rem)] z-40 sm:inset-x-auto sm:right-4 sm:max-w-sm"
    >
      <div className="relative rounded-card bg-steel p-4 pr-12 text-lime shadow-iso">
        <p className="text-small">{strings.text}</p>
        <div className="mt-3 flex gap-2">
          <a
            href={targetHref}
            hrefLang={targetLocale}
            onClick={() => storeChoice(targetLocale)}
            className="inline-flex min-h-11 items-center rounded-tag bg-amber px-4 text-[0.95rem] font-semibold text-steel"
          >
            {strings.switch}
          </a>
          <button
            type="button"
            onClick={stay}
            className="inline-flex min-h-11 items-center rounded-tag border-2 border-lime px-4 text-[0.95rem] font-semibold"
          >
            {strings.stay}
          </button>
        </div>
        <button
          type="button"
          onClick={stay}
          aria-label={strings.close}
          className="absolute top-1 right-1 inline-flex size-11 items-center justify-center rounded-tag text-mist hover:text-lime"
        >
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>
      </div>
    </div>
  );
}
