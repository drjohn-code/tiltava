/**
 * Language suggestion rules. These replace the "or" rules in BUILD-PROMPT §5,
 * which contradicted each other (a visitor in Lithuania with an English
 * browser would be told to switch on both language versions):
 *
 * 1. Any explicit choice (Switch, Stay, or the LT | EN switch) ends suggestions.
 * 2. The browser's language list decides: its first `lt` or `en` entry.
 * 3. Only if the browser lists neither, the visitor's country breaks the tie:
 *    LT → Lithuanian, anywhere else → English.
 *
 * The banner only ever suggests; nothing redirects.
 */
import { isLocale, type Locale } from './locales';

export const LANG_CHOICE_KEY = 'tiltava.lang';

export type Decision =
  | { kind: 'none' }
  | { kind: 'suggest'; locale: Locale }
  | { kind: 'ask-country' };

export function preferredLocale(languages: readonly string[]): Locale | null {
  for (const tag of languages) {
    const primary = tag.toLowerCase().split('-')[0];
    if (isLocale(primary)) return primary;
  }
  return null;
}

export function decideFromBrowser(
  pageLocale: Locale,
  languages: readonly string[],
  storedChoice: string | null,
): Decision {
  if (storedChoice) return { kind: 'none' };
  const preferred = preferredLocale(languages);
  if (preferred) return preferred === pageLocale ? { kind: 'none' } : { kind: 'suggest', locale: preferred };
  return { kind: 'ask-country' };
}

export function decideFromCountry(pageLocale: Locale, country: string | null): Decision {
  if (!country || !/^[A-Za-z]{2}$/.test(country)) return { kind: 'none' };
  const target: Locale = country.toUpperCase() === 'LT' ? 'lt' : 'en';
  return target === pageLocale ? { kind: 'none' } : { kind: 'suggest', locale: target };
}
