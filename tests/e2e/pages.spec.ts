import { expect, test } from '@playwright/test';
import { LIVE_PAGES, SITE_URL } from './pages';

/** §2 and §9: every page renders in both languages with complete, correct head tags. */
for (const page of LIVE_PAGES) {
  test.describe(`${page.path}`, () => {
    test('renders with one H1, valid meta, canonical and hreflang', async ({ page: p }) => {
      const errors: string[] = [];
      p.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
      p.on('pageerror', (err) => errors.push(err.message));

      const response = await p.goto(page.path);
      expect(response?.status()).toBe(200);
      expect(response?.request().redirectedFrom()).toBeNull();

      await expect(p.locator('html')).toHaveAttribute('lang', page.locale);
      await expect(p.locator('h1')).toHaveCount(1);

      const title = await p.title();
      expect(title.length).toBeGreaterThan(0);
      expect([...title].length).toBeLessThanOrEqual(60);

      const description = await p.locator('meta[name="description"]').getAttribute('content');
      expect([...(description ?? '')].length).toBeGreaterThanOrEqual(120);
      expect([...(description ?? '')].length).toBeLessThanOrEqual(160);

      await expect(p.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `${SITE_URL}${page.path}`,
      );

      const hreflang = await p
        .locator('link[rel="alternate"][hreflang]')
        .evaluateAll((els) =>
          Object.fromEntries(els.map((e) => [e.getAttribute('hreflang'), e.getAttribute('href')])),
        );
      const expected: Record<string, string> = {};
      for (const [locale, path] of Object.entries(page.alternates))
        expected[locale] = `${SITE_URL}${path}`;
      if (page.alternates.lt && page.alternates.en)
        expected['x-default'] = `${SITE_URL}${page.alternates.lt}`;
      expect(hreflang).toEqual(expected);

      expect(errors).toEqual([]);
    });

    test('has valid JSON-LD', async ({ page: p }) => {
      await p.goto(page.path);
      const blocks = await p.locator('script[type="application/ld+json"]').allTextContents();
      expect(blocks.length).toBeGreaterThan(0);
      const nodes = blocks.flatMap((b) => {
        const data = JSON.parse(b) as { '@context': string; '@graph': Record<string, unknown>[] };
        expect(data['@context']).toBe('https://schema.org');
        return data['@graph'];
      });
      for (const node of nodes) {
        expect(typeof node['@type']).toBe('string');
        expect(String(node['@id'])).toMatch(/^https?:\/\//);
      }
      const types = nodes.map((n) => n['@type']);
      expect(types).toContain('Organization');
      expect(types).toContain('WebSite');
      const webPage = nodes.find((n) => n['@type'] === 'WebPage');
      expect(webPage?.url).toBe(`${SITE_URL}${page.path}`);
      if (page.key !== 'home') expect(types).toContain('BreadcrumbList');
      // Unconfirmed facts must not leak into structured data.
      expect(JSON.stringify(nodes)).not.toMatch(/CONFIRM|PATVIRTINTI/);
    });
  });
}

test('titles and descriptions are unique across pages', async ({ page }) => {
  const seen = { titles: new Set<string>(), descriptions: new Set<string>() };
  for (const live of LIVE_PAGES) {
    await page.goto(live.path);
    const title = await page.title();
    const description =
      (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';
    expect(seen.titles.has(title), `duplicate title: ${title}`).toBe(false);
    expect(seen.descriptions.has(description), `duplicate description on ${live.path}`).toBe(false);
    seen.titles.add(title);
    seen.descriptions.add(description);
  }
});

test('the LT | EN switch links to the same page in the other language', async ({ page }) => {
  await page.goto('/lt/privatumas');
  await expect(page.locator('header a[data-lang-choice="en"]').first()).toHaveAttribute(
    'href',
    '/en/privacy',
  );
  await page.goto('/en/cookies');
  await expect(page.locator('header a[data-lang-choice="lt"]').first()).toHaveAttribute(
    'href',
    '/lt/slapukai',
  );
});

test('sitemap lists every live page with alternates', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  for (const live of LIVE_PAGES) expect(xml).toContain(`<loc>${SITE_URL}${live.path}</loc>`);
  expect(xml).toContain('hreflang="x-default"');
  // Projects and guides stay out until real ones exist.
  expect(xml).not.toContain('/projektai');
  expect(xml).not.toContain('/en/guides');
});

test('robots.txt allows crawling and links the sitemap', async ({ request }) => {
  const txt = await (await request.get('/robots.txt')).text();
  expect(txt).toMatch(/User-Agent: \*\nAllow: \//);
  expect(txt).toContain('GPTBot');
  expect(txt).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
});
