import { expect, test } from '@playwright/test';
import { DISMISSED_BANNERS } from './pages';

/**
 * Section illustrations (components/art, components/three): finished by
 * default, developing with scroll only under js-motion, never needed to read
 * the page.
 */
test.use({ storageState: DISMISSED_BANNERS });

test('with reduced motion every illustration shows its finished state', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en');
  await expect(page.locator('#how-we-build .method-art')).toHaveAttribute('data-step', '5');
  await expect(page.locator('.hero-visual')).not.toHaveAttribute('data-3d', 'ready');
  // No 3D at all: the still drawings stay.
  await expect(page.locator('#how-we-build .method-art')).not.toHaveAttribute('data-3d', 'ready');
  // The wall is exploded and the skyline built: --p is never set.
  const transform = await page
    .locator('.wall-layer[data-layer="3"]')
    .evaluate((el) => getComputedStyle(el).transform);
  expect(transform).not.toBe('none');
  expect(
    await page.locator('.skyline-art').evaluate((el) => el.style.getPropertyValue('--p')),
  ).toBe('');
});

test('the method drawing follows the scroll through all six stages', async ({ page }) => {
  await page.goto('/en');
  await page.mouse.wheel(0, 300); // the reader starts scrolling
  const art = page.locator('#how-we-build .method-art');
  await art.scrollIntoViewIfNeeded();
  const seen = new Set<string>();
  for (let i = 0; i < 30; i++) {
    seen.add((await art.getAttribute('data-step')) ?? '');
    if (seen.has('5')) break;
    await page.mouse.wheel(0, 250);
    await page.waitForTimeout(120);
  }
  expect(seen.has('5')).toBe(true);
  expect(seen.size).toBeGreaterThan(2);
});

test('scroll drives the skyline from empty to complete', async ({ page }) => {
  await page.goto('/en');
  await page.mouse.wheel(0, 200);
  const sky = page.locator('.skyline-art');
  await sky.evaluate((el) =>
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - window.innerHeight),
  );
  await page.waitForTimeout(200);
  expect(Number(await sky.evaluate((el) => el.style.getPropertyValue('--p')))).toBeLessThan(0.2);
  await sky.evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(200);
  expect(Number(await sky.evaluate((el) => el.style.getPropertyValue('--p')))).toBe(1);
});

test('the Lithuanian balcony page exists and is linked from the services hub', async ({ page }) => {
  await page.goto('/lt/paslaugos');
  const link = page.getByRole('link', { name: 'Balkonų įrengimas, renovacija ir stiklinimas' });
  await expect(link).toHaveAttribute('href', '/lt/paslaugos/balkonu-irengimas-ir-stiklinimas');
});
