import { describe, expect, it } from 'vitest';
import { hasConfirm, splitConfirm } from '@/lib/confirm';
import { parseConsent, readConsentCookie, serializeConsent } from '@/lib/consent';
import { decideFromBrowser, decideFromCountry, preferredLocale } from '@/lib/language-suggest';
import en from '@/messages/en.json';
import lt from '@/messages/lt.json';

describe('confirm markers', () => {
  it('splits text around EN and LT markers', () => {
    expect(splitConfirm('10+ years · [CONFIRM: projects delivered]')).toEqual([
      { type: 'text', value: '10+ years · ' },
      { type: 'marker', value: '[CONFIRM: projects delivered]' },
    ]);
    expect(splitConfirm('[PATVIRTINTI] d. d.')[0]).toEqual({
      type: 'marker',
      value: '[PATVIRTINTI]',
    });
    expect(hasConfirm('no markers here')).toBe(false);
    expect(hasConfirm('a [CONFIRM: b] c')).toBe(true);
  });
});

describe('language suggestion', () => {
  it('takes the first lt or en entry from the browser list', () => {
    expect(preferredLocale(['de-DE', 'en-GB', 'lt'])).toBe('en');
    expect(preferredLocale(['LT-lt'])).toBe('lt');
    expect(preferredLocale(['de', 'fr'])).toBeNull();
  });

  it('suggests the browser language when it differs from the page', () => {
    expect(decideFromBrowser('lt', ['en-US'], null)).toEqual({ kind: 'suggest', locale: 'en' });
    expect(decideFromBrowser('en', ['lt-LT'], null)).toEqual({ kind: 'suggest', locale: 'lt' });
    expect(decideFromBrowser('lt', ['lt-LT', 'en'], null)).toEqual({ kind: 'none' });
  });

  it('never suggests after an explicit choice', () => {
    expect(decideFromBrowser('lt', ['en-US'], 'lt')).toEqual({ kind: 'none' });
    expect(decideFromBrowser('lt', ['de'], 'en')).toEqual({ kind: 'none' });
  });

  it('does not ping-pong for an English browser in Lithuania', () => {
    // Spec §5's "or" rules would suggest EN on LT pages and LT on EN pages.
    expect(decideFromBrowser('lt', ['en-US'], null)).toEqual({ kind: 'suggest', locale: 'en' });
    expect(decideFromBrowser('en', ['en-US'], null)).toEqual({ kind: 'none' });
  });

  it('asks for the country only when the browser lists neither language', () => {
    expect(decideFromBrowser('en', ['de-DE'], null)).toEqual({ kind: 'ask-country' });
    expect(decideFromCountry('en', 'LT')).toEqual({ kind: 'suggest', locale: 'lt' });
    expect(decideFromCountry('lt', 'DE')).toEqual({ kind: 'suggest', locale: 'en' });
    expect(decideFromCountry('lt', 'LT')).toEqual({ kind: 'none' });
    expect(decideFromCountry('lt', null)).toEqual({ kind: 'none' });
    expect(decideFromCountry('lt', 'XYZ')).toEqual({ kind: 'none' });
  });
});

describe('consent cookie', () => {
  it('round-trips a choice', () => {
    const raw = serializeConsent({ analytics: true, marketing: false }, 1000);
    expect(parseConsent(raw)).toEqual({ analytics: true, marketing: false, timestamp: 1000 });
  });

  it('rejects other versions and garbage', () => {
    expect(parseConsent('{"v":2,"a":true}')).toBeNull();
    expect(parseConsent('not json')).toBeNull();
    expect(parseConsent('')).toBeNull();
  });

  it('reads the cookie from a cookie header', () => {
    const value = encodeURIComponent(serializeConsent({ analytics: false, marketing: false }, 5));
    expect(readConsentCookie(`a=1; tiltava_consent=${value}; b=2`)).toBe(
      serializeConsent({ analytics: false, marketing: false }, 5),
    );
    expect(readConsentCookie('a=1')).toBeNull();
  });
});

describe('UI strings', () => {
  function keys(obj: object, prefix = ''): string[] {
    return Object.entries(obj).flatMap(([k, v]) =>
      v && typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
    );
  }

  it('has the same keys in both languages, except each file’s own language suggestion', () => {
    const ltKeys = keys(lt)
      .filter((k) => k !== 'lang.suggestToLt')
      .sort();
    const enKeys = keys(en)
      .filter((k) => k !== 'lang.suggestToEn')
      .sort();
    expect(ltKeys).toEqual(enKeys);
  });

  it('has no empty strings', () => {
    for (const messages of [lt, en]) {
      const flat = JSON.stringify(messages);
      expect(flat).not.toMatch(/:""/);
    }
  });

  it('uses the §8.1 strings verbatim', () => {
    expect(lt.cta.quote).toBe('Gauti pasiūlymą');
    expect(en.cta.quote).toBe('Get a quote');
    expect(lt.footer.tagline).toBe('Išmaniau suprojektuota. Tvirčiau pastatyta.');
    expect(en['404'].title).toBe("This page isn't built yet.");
  });
});
