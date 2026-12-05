import { expect, test, type Page } from '@playwright/test';
import { DISMISSED_BANNERS } from './pages';

const suggestEn = 'This page is in Lithuanian. Switch to English?';
const suggestLt = 'Atrodo, kad jums patogiau lietuviškai. Pereiti į lietuvių kalbą?';

async function mockGeo(page: Page, country: string | null) {
  await page.route('**/api/geo', (route) => route.fulfill({ json: { country } }));
}

test.describe('language suggestion banner', () => {
  test.use({ storageState: DISMISSED_BANNERS });

  test.describe('English browser', () => {
    test.use({ locale: 'en-US' });

    test('suggests English on a Lithuanian page, in English, without redirecting', async ({
      page,
    }) => {
      await page.goto('/lt/privatumas');
      const banner = page.getByRole('region', { name: suggestEn });
      await expect(banner).toBeVisible();
      await expect(banner).toHaveAttribute('lang', 'en');
      await expect(banner.getByRole('link', { name: 'Switch' })).toHaveAttribute(
        'href',
        '/en/privacy',
      );
      expect(page.url()).toContain('/lt/privatumas');
    });

    test('shows nothing on the English page', async ({ page }) => {
      await page.goto('/en');
      await page.waitForTimeout(800);
      await expect(page.getByRole('region', { name: suggestLt })).toHaveCount(0);
    });

    test('Stay is remembered', async ({ page }) => {
      await page.goto('/lt');
      await page.getByRole('button', { name: 'Stay' }).click();
      await page.reload();
      await page.waitForTimeout(800);
      await expect(page.getByRole('region', { name: suggestEn })).toHaveCount(0);
    });

    test('using the LT | EN switch counts as a choice', async ({ page }) => {
      await page.goto('/en');
      await page.locator('header a[data-lang-choice="lt"]').first().click();
      await expect(page).toHaveURL(/\/lt$/);
      await page.waitForTimeout(800);
      await expect(page.getByRole('region', { name: suggestEn })).toHaveCount(0);
    });
  });

  test.describe('Lithuanian browser', () => {
    test.use({ locale: 'lt-LT' });

    test('suggests Lithuanian on an English page, in Lithuanian', async ({ page }) => {
      await page.goto('/en/terms');
      const banner = page.getByRole('region', { name: suggestLt });
      await expect(banner).toBeVisible();
      await expect(banner.getByRole('link', { name: 'Pereiti' })).toHaveAttribute(
        'href',
        '/lt/salygos',
      );
    });

    test('shows nothing on the Lithuanian page', async ({ page }) => {
      await page.goto('/lt');
      await page.waitForTimeout(800);
      await expect(page.getByRole('region', { name: suggestEn })).toHaveCount(0);
    });
  });

  test.describe('browser with neither language', () => {
    test.use({ locale: 'de-DE' });

    test('visitor in Lithuania is offered Lithuanian on English pages', async ({ page }) => {
      await mockGeo(page, 'LT');
      await page.goto('/en');
      await expect(page.getByRole('region', { name: suggestLt })).toBeVisible();
    });

    test('visitor elsewhere is offered English on Lithuanian pages', async ({ page }) => {
      await mockGeo(page, 'DE');
      await page.goto('/lt');
      await expect(page.getByRole('region', { name: suggestEn })).toBeVisible();
    });

    test('unknown country: no suggestion', async ({ page }) => {
      await mockGeo(page, null);
      await page.goto('/lt');
      await page.waitForTimeout(800);
      await expect(page.getByRole('region', { name: suggestEn })).toHaveCount(0);
    });
  });
});

test.describe('consent banner', () => {
  test.use({ locale: 'lt-LT' });

  async function consentCookie(page: Page) {
    const cookie = (await page.context().cookies()).find((c) => c.name === 'tiltava_consent');
    return cookie ? JSON.parse(decodeURIComponent(cookie.value)) : null;
  }

  test('asks on the first visit; Reject is stored for 12 months', async ({ page }) => {
    await page.goto('/lt');
    const banner = page.getByRole('region', { name: 'Slapukai' });
    await expect(banner).toBeVisible();
    await banner.getByRole('button', { name: 'Atmesti' }).click();
    await expect(banner).toHaveCount(0);

    const stored = await consentCookie(page);
    expect(stored).toMatchObject({ v: 1, a: false, m: false });
    const cookie = (await page.context().cookies()).find((c) => c.name === 'tiltava_consent');
    const days = ((cookie?.expires ?? 0) * 1000 - Date.now()) / 86_400_000;
    expect(days).toBeGreaterThan(364);
    expect(days).toBeLessThanOrEqual(366);

    await page.reload();
    await page.waitForTimeout(500);
    await expect(page.getByRole('region', { name: 'Slapukai' })).toHaveCount(0);
  });

  test('Cookie settings in the footer reopens it with per-category choices', async ({ page }) => {
    await page.goto('/lt');
    await page
      .getByRole('region', { name: 'Slapukai' })
      .getByRole('button', { name: 'Sutinku' })
      .click();
    expect(await consentCookie(page)).toMatchObject({ a: true, m: true });

    await page.getByRole('link', { name: 'Slapukų nustatymai' }).click();
    const banner = page.getByRole('region', { name: 'Slapukai' });
    await expect(banner).toBeVisible();
    await expect(banner.getByRole('checkbox', { name: /Būtinieji/ })).toBeDisabled();
    await banner.getByRole('checkbox', { name: /Rinkodaros/ }).uncheck();
    await banner.getByRole('button', { name: 'Išsaugoti pasirinkimą' }).click();
    expect(await consentCookie(page)).toMatchObject({ a: true, m: false });
    expect(page.url()).toMatch(/\/lt$/);
  });
});
