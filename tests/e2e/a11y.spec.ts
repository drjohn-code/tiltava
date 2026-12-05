import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { DISMISSED_BANNERS, LIVE_PAGES } from './pages';

/** §2 and §13: zero serious or critical axe violations on every template. */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function seriousViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`);
}

for (const live of LIVE_PAGES) {
  test(`axe: ${live.path}`, async ({ page }) => {
    await page.goto(live.path);
    expect(await seriousViolations(page)).toEqual([]);
  });
}

test('axe: localized 404', async ({ page }) => {
  await page.goto('/en/no-such-page');
  expect(await seriousViolations(page)).toEqual([]);
});

test('axe: global 404', async ({ page }) => {
  await page.goto('/no-such-page');
  expect(await seriousViolations(page)).toEqual([]);
});

test.describe('with banners showing', () => {
  test.use({ locale: 'en-US' });

  test('axe: consent and language banners', async ({ page }) => {
    await page.goto('/lt');
    await expect(page.getByRole('region', { name: 'Slapukai' })).toBeVisible();
    await expect(page.getByRole('region', { name: /Switch to English/ })).toBeVisible();
    expect(await seriousViolations(page)).toEqual([]);
    await page.getByRole('button', { name: 'Nustatymai' }).click();
    expect(await seriousViolations(page)).toEqual([]);
  });
});

test.describe('mobile menu', () => {
  test.use({ storageState: DISMISSED_BANNERS, viewport: { width: 375, height: 812 } });

  test('opens, is accessible and closes with Escape', async ({ page }) => {
    await page.goto('/lt');
    await page.getByRole('button', { name: 'Meniu' }).click();
    const menu = page.getByRole('dialog', { name: 'Pagrindinis meniu' });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('link', { name: /Paslaugos/ })).toBeVisible();
    expect(await seriousViolations(page)).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
  });

  test('has no horizontal overflow', async ({ page }) => {
    for (const path of ['/lt', '/en', '/lt/privatumas', '/en/cookies']) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
});

test.describe('keyboard', () => {
  test.use({ storageState: DISMISSED_BANNERS });

  test('the first Tab reaches the skip link, which moves focus to main', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium');
    await page.goto('/en');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main#main')).toBeFocused();
  });
});
