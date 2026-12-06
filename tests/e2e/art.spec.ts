import { expect, test } from '@playwright/test';
import { DISMISSED_BANNERS } from './pages';

/**
 * Section illustrations (components/art): finished by default, animated only
 * under js-motion. Never required for reading the page.
 */
test.use({ storageState: DISMISSED_BANNERS });

test('with reduced motion every illustration shows its finished state', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en');
  await expect(page.locator('.method-art')).toHaveAttribute('data-step', '5');
  await expect(page.locator('.hero-3d canvas')).toHaveCount(1);
  await expect(page.locator('.hero-visual')).not.toHaveAttribute('data-3d', 'ready');
  // The wall is exploded: its outer layer sits away from the origin.
  const transform = await page
    .locator('.wall-layer[data-layer="3"]')
    .evaluate((el) => getComputedStyle(el).transform);
  expect(transform).not.toBe('none');
  await expect(page.locator('.facade-window').first()).toHaveCSS('fill', 'rgb(245, 194, 107)');
});

test('the method drawing plays through all six stages', async ({ page }) => {
  await page.goto('/en');
  await page.mouse.wheel(0, 300); // the reader starts scrolling
  const art = page.locator('.method-art');
  await art.scrollIntoViewIfNeeded();
  // Pinned on desktop, autoplay elsewhere: either way it reaches the last stage.
  for (let i = 0; i < 12; i++) {
    if ((await art.getAttribute('data-step')) === '5') break;
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(700);
  }
  await expect(art).toHaveAttribute('data-step', '5', { timeout: 10_000 });
});

test('the Lithuanian balcony page exists and is linked from the services hub', async ({ page }) => {
  await page.goto('/lt/paslaugos');
  const link = page.getByRole('link', { name: 'Balkonų įrengimas, renovacija ir stiklinimas' });
  await expect(link).toHaveAttribute('href', '/lt/paslaugos/balkonu-irengimas-ir-stiklinimas');
});
