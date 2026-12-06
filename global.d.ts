import type en from './messages/en.json';
import type { routing } from './i18n/routing';

declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    // The two files share keys, except the language suggestion, which each
    // file holds only for its own language (BUILD-PROMPT §8.1). Typed from the
    // English file plus the Lithuanian-only key: intersecting both whole files
    // makes next-intl's namespace types too deep for TypeScript.
    // tests/unit/messages.test.ts checks that the files keep the same keys.
    Messages: typeof en & { lang: { suggestToLt: string } };
  }
}
