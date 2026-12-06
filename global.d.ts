import type en from './messages/en.json';
import type lt from './messages/lt.json';
import type { routing } from './i18n/routing';

declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    // The two files share keys, except the language suggestion, which each
    // file holds only for its own language (BUILD-PROMPT §8.1).
    Messages: typeof en & typeof lt;
  }
}
