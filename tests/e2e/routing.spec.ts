import { expect, test } from '@playwright/test';

/** §2 and §5: the only automatic redirect is `/` → `/lt`; never by language or IP. */
test('/ redirects permanently to /lt', async ({ request }) => {
  const res = await request.get('/', { maxRedirects: 0 });
  expect(res.status()).toBe(308);
  expect(res.headers()['location']).toBe('/lt');
});

for (const [path, acceptLanguage] of [
  ['/lt', 'en-US,en;q=0.9'],
  ['/en', 'lt-LT,lt;q=0.9'],
  ['/lt/privatumas', 'en'],
  ['/en/privacy', 'lt'],
] as const) {
  test(`${path} is served as-is to Accept-Language: ${acceptLanguage}`, async ({ request }) => {
    const res = await request.get(path, {
      maxRedirects: 0,
      headers: {
        'Accept-Language': acceptLanguage,
        'x-vercel-ip-country': acceptLanguage.startsWith('lt') ? 'LT' : 'CA',
      },
    });
    expect(res.status()).toBe(200);
    expect(res.headers()['set-cookie'] ?? '').not.toContain('NEXT_LOCALE');
  });
}

test('/ ignores Accept-Language and always goes to /lt', async ({ request }) => {
  const res = await request.get('/', { maxRedirects: 0, headers: { 'Accept-Language': 'en-CA' } });
  expect(res.headers()['location']).toBe('/lt');
});

test('unknown paths get the server-rendered 404, without redirects', async ({ page }) => {
  // One prerendered page serves every unknown address, in both languages
  // (Next 16.5 renders a notFound() boundary only in the browser).
  for (const path of [
    '/lt/sio-puslapio-nera',
    '/en/no-such-page',
    '/lt/projektai',
    '/en/services/no-such-service',
  ]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(404);
    expect(res?.request().redirectedFrom()).toBeNull();
    await expect(page.locator('h1')).toHaveText('Šis puslapis dar nepastatytas.');
    await expect(page.getByRole('heading', { name: "This page isn't built yet." })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Home page' })).toHaveAttribute('href', '/en');
    await expect(page.getByRole('link', { name: 'Į pradžią' })).toHaveAttribute('href', '/lt');
  }
});

test('paths without a locale prefix 404 instead of redirecting', async ({ page }) => {
  const res = await page.goto('/paslaugos');
  expect(res?.status()).toBe(404);
  expect(res?.request().redirectedFrom()).toBeNull();
  await expect(page.locator('h1')).toHaveText('Šis puslapis dar nepastatytas.');
  await expect(page.getByRole('link', { name: 'Home page' })).toHaveAttribute('href', '/en');
});

test('the geo endpoint returns the Vercel country header and is never cached', async ({
  request,
}) => {
  const res = await request.get('/api/geo', { headers: { 'x-vercel-ip-country': 'LT' } });
  expect(await res.json()).toEqual({ country: 'LT' });
  expect(res.headers()['cache-control']).toContain('no-store');
  const none = await request.get('/api/geo');
  expect(await none.json()).toEqual({ country: null });
});

test('Open Graph images are generated per page and language', async ({ request }) => {
  for (const path of ['/og/lt/home.png', '/og/en/home.png', '/og/lt/privacy.png']) {
    const res = await request.get(path);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toBe('image/png');
  }
});
