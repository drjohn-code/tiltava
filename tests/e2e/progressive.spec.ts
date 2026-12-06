import { expect, test } from '@playwright/test';
import { DISMISSED_BANNERS } from './pages';

/** §0.4, §7.5, §13: all text is server-rendered and readable without JavaScript or motion. */
test.describe('JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  test('home shows all its text and navigation', async ({ page }) => {
    await page.goto('/en');
    await expect(page.locator('h1')).toHaveText(
      'Construction and renovation, from first scan to final key',
    );
    await expect(page.getByText(/planned digitally and built by experienced crews/)).toBeVisible();
    // Every section below the hero is in the HTML too.
    await expect(page.getByRole('heading', { name: 'What we build' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Custom home building, turnkey' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Where we build' })).toBeVisible();
    await expect(page.getByText('25+ years in Canada')).toBeVisible();
    await expect(
      page.locator('footer').getByRole('link', { name: 'Privacy policy' }),
    ).toBeVisible();
    // No client-only banners without JS.
    await expect(page.getByRole('region', { name: 'Cookies' })).toHaveCount(0);
  });

  test('legal pages show their full text', async ({ page }) => {
    await page.goto('/lt/privatumas');
    await expect(page.locator('h1')).toHaveText('Privatumo politika');
    await expect(page.getByRole('heading', { name: 'Jūsų teisės' })).toBeVisible();
    await expect(page.locator('mark.confirm-marker').first()).toBeVisible();
  });

  test('the 404 page is server-rendered', async ({ page }) => {
    for (const path of ['/en/no-such-page', '/paslaugos']) {
      const res = await page.goto(path);
      expect(res?.status()).toBe(404);
      await expect(page.locator('h1')).toHaveText('Šis puslapis dar nepastatytas.');
      await expect(page.getByText('The address may have changed.')).toBeVisible();
    }
  });

  test('the language switch is a plain link', async ({ page }) => {
    await page.goto('/lt/salygos');
    await page.locator('header a[data-lang-choice="en"]').first().click();
    await expect(page).toHaveURL(/\/en\/terms$/);
  });

  test('Cookie settings falls back to the cookie policy', async ({ page }) => {
    await page.goto('/en');
    await expect(page.getByRole('link', { name: 'Cookie settings' })).toHaveAttribute(
      'href',
      '/en/cookies#settings',
    );
  });

  test.describe('on a phone', () => {
    test.use({ viewport: { width: 375, height: 812 } });

    test('the mobile menu still opens (native popover)', async ({ page }) => {
      await page.goto('/lt');
      await page.getByRole('button', { name: 'Meniu' }).click();
      await expect(page.getByRole('dialog', { name: 'Pagrindinis meniu' })).toBeVisible();
    });
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce', storageState: DISMISSED_BANNERS });

  test('content is visible immediately and fully opaque', async ({ page }) => {
    await page.goto('/lt');
    const h1 = page.locator('h1');
    await expect(h1).toBeVisible();
    expect(await h1.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  });
});
