import { describe, expect, it } from 'vitest';
import { SITE_URL } from '@/lib/site';
import { buildMetadata, hreflangFor } from '@/lib/seo';

describe('hreflang', () => {
  it('lists both languages and x-default → lt for bilingual pages', () => {
    expect(hreflangFor({ key: 'privacy' })).toEqual({
      lt: `${SITE_URL}/lt/privatumas`,
      en: `${SITE_URL}/en/privacy`,
      'x-default': `${SITE_URL}/lt/privatumas`,
    });
  });

  it('lists only the existing language for single-language pages', () => {
    expect(hreflangFor({ key: 'service', id: 'multiplex' })).toEqual({
      en: `${SITE_URL}/en/services/multiplex`,
    });
  });
});

describe('buildMetadata', () => {
  const meta = buildMetadata({
    locale: 'en',
    page: { key: 'terms' },
    title: 'Website Terms of Use | Tiltava',
    description: 'x'.repeat(150),
    ogImageKey: 'terms',
  });

  it('sets an absolute self-referencing canonical', () => {
    expect(meta.alternates?.canonical).toBe(`${SITE_URL}/en/terms`);
  });

  it('uses the exact title, without a template', () => {
    expect(meta.title).toEqual({ absolute: 'Website Terms of Use | Tiltava' });
  });

  it('points Open Graph at the generated image for the page and locale', () => {
    const images = meta.openGraph?.images as { url: string }[];
    expect(images[0]?.url).toBe(`${SITE_URL}/og/en/terms.png`);
    expect(meta.openGraph?.locale).toBe('en_CA');
  });

  it('is indexable unless noindex is set', () => {
    expect(meta.robots).toEqual({ index: true, follow: true });
    const draft = buildMetadata({
      locale: 'lt',
      page: { key: 'terms' },
      title: 't',
      description: 'd',
      noindex: true,
    });
    expect(draft.robots).toEqual({ index: false, follow: true });
  });

  it('refuses to build metadata for a language the page does not exist in', () => {
    expect(() =>
      buildMetadata({
        locale: 'lt',
        page: { key: 'service', id: 'multiplex' },
        title: 't',
        description: 'd',
      }),
    ).toThrow();
  });
});
