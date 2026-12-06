import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { DISMISSED_BANNERS } from './pages';

/**
 * The Construction Sequence (BUILD-PROMPT §7, §13): content safety, tiers,
 * jumps, the Build Meter and pinning, on the /dev/motion test page.
 */
const PAGE = '/en/dev/motion';
const SECTIONS = ['foundation', 'structure', 'envelope', 'systems', 'finishes', 'handover'];

test.use({ storageState: DISMISSED_BANNERS });

const isDesktop = (page: Page) => (page.viewportSize()?.width ?? 0) >= 1024;

/** Puts a section's top at a fraction of the viewport height. */
async function scrollSectionTo(page: Page, id: string, fraction: number) {
  await page.evaluate(
    ([id, fraction]) => {
      const el = document.getElementById(id as string)!;
      const box = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
      const top = box.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top - window.innerHeight * (fraction as number));
    },
    [id, fraction],
  );
}

/** The engine loads after the reader's first scroll: give it one, then a moment. */
async function prime(page: Page) {
  await page.evaluate(() => window.scrollTo(0, 1));
  await page.waitForTimeout(600);
}

/** Lowest opacity among a section's hoisted blocks. */
function minHoistOpacity(page: Page, id: string) {
  return page.evaluate((id) => {
    const blocks = [...document.querySelectorAll(`#${id} [data-hoist]`)];
    return Math.min(...blocks.map((b) => Number(getComputedStyle(b).opacity)));
  }, id);
}

/** Scrolls slowly through the whole page, letting each section play. */
async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= height; y += 300) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(2000);
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every section shows its text, and the stage links work', async ({ page }) => {
    await page.goto(PAGE);
    for (const id of SECTIONS) {
      const heading = page.locator(`#${id} h2`);
      await heading.scrollIntoViewIfNeeded();
      await expect(heading).toBeVisible();
      expect(await minHoistOpacity(page, id), id).toBe(1);
    }
    // The stage links are the desktop gauge; phones get the progress bar.
    if (!isDesktop(page)) return;
    const nav = page.getByRole('navigation', { name: 'Build stages' });
    await expect(nav.getByRole('link')).toHaveCount(7);
    await expect(nav.getByRole('link', { name: 'Envelope · 55 %' })).toHaveAttribute(
      'href',
      '#envelope',
    );
  });

  test('the 404 page is complete HTML', async ({ page }) => {
    const res = await page.goto('/en/no-such-page');
    expect(res?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: "This page isn't built yet." })).toBeVisible();
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('nothing hides, nothing pins and no scaffold is drawn', async ({ page }) => {
    await page.goto(PAGE);
    await expect(page.locator('html')).not.toHaveClass(/js-motion/);
    await scrollThrough(page);
    for (const id of SECTIONS) expect(await minHoistOpacity(page, id), id).toBe(1);
    await expect(page.locator('.build-scaffold')).toHaveCount(0);
    await expect(page.locator('.pin-spacer')).toHaveCount(0);
  });
});

test.describe('full motion', () => {
  test('text shows within 700 ms of a section reaching the viewport', async ({ page }) => {
    await page.goto(PAGE);
    await prime(page);
    await scrollSectionTo(page, 'envelope', 0.75);
    const start = Date.now();
    // Poll the first block (the heading) until it starts to appear.
    let elapsed = Infinity;
    for (let i = 0; i < 60; i++) {
      const opacity = await page
        .locator('#envelope [data-hoist]')
        .first()
        .evaluate((el) => Number(getComputedStyle(el).opacity));
      if (opacity > 0.05) {
        elapsed = Date.now() - start;
        break;
      }
      await page.waitForTimeout(20);
    }
    expect(elapsed).toBeLessThan(700);
  });

  test('the sequence ends with the scaffold struck and the decoration kept', async ({ page }) => {
    await page.goto(PAGE);
    await prime(page);
    await scrollSectionTo(page, 'envelope', 0.75);
    await expect(page.locator('#envelope .build-scaffold')).toHaveCount(1);
    await expect(page.locator('#envelope')).toHaveAttribute('data-build-state', 'done', {
      timeout: 3000,
    });
    await expect(page.locator('#envelope .build-scaffold')).toHaveCount(0);
    expect(await minHoistOpacity(page, 'envelope')).toBe(1);
    const decoration = await page.evaluate(() => ({
      brackets: getComputedStyle(document.querySelector('#envelope .build-brackets')!).opacity,
      line: getComputedStyle(document.querySelector('#envelope .build-dim__line--end')!).transform,
      label: document.querySelector('#envelope [data-build-label]')!.textContent,
    }));
    expect(decoration).toEqual({
      brackets: '1',
      line: 'none',
      label: 'Stage\u00a003 · Envelope · 55\u00a0%',
    });
  });

  test('the scaffold stays under 250 elements', async ({ page }) => {
    await page.goto(PAGE);
    await prime(page);
    let largest = 0;
    for (const id of SECTIONS) {
      await scrollSectionTo(page, id, 0.75);
      await page.waitForTimeout(250);
      largest = Math.max(
        largest,
        await page.locator(`#${id} .build-scaffold, #${id} .build-scaffold *`).count(),
      );
    }
    expect(largest).toBeGreaterThan(0);
    expect(largest).toBeLessThanOrEqual(250);
  });

  test('jumping to an anchor shows the final state at once', async ({ page }) => {
    await page.goto(`${PAGE}#envelope`);
    await expect(page.locator('#envelope')).toHaveAttribute('data-build-state', 'done', {
      timeout: 300,
    });
    expect(await minHoistOpacity(page, 'envelope')).toBe(1);
    await expect(page.locator('#envelope .build-scaffold')).toHaveCount(0);
  });

  test('keyboard focus inside a section finishes it', async ({ page }) => {
    await page.goto(PAGE);
    await prime(page);
    await page.locator('#handover a').focus();
    await expect(page.locator('#handover')).toHaveAttribute('data-build-state', 'done', {
      timeout: 200,
    });
    expect(await minHoistOpacity(page, 'handover')).toBe(1);
  });

  test('sections scrolled past are never left hidden', async ({ page }) => {
    await page.goto(PAGE);
    await page.waitForTimeout(300);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(400);
    await page.evaluate(() => window.scrollTo(0, 0));
    await scrollThrough(page);
    for (const id of SECTIONS) expect(await minHoistOpacity(page, id), id).toBe(1);
  });

  test('no console errors while the page builds', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(PAGE);
    await scrollThrough(page);
    expect(errors).toEqual([]);
  });

  test('no serious axe violations once built', async ({ page }) => {
    await page.goto(PAGE);
    await scrollThrough(page);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const serious = results.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    );
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
  });
});

test.describe('lite tier', () => {
  test('a 200 ms fade replaces the scaffold reveal', async ({ page }) => {
    await page.goto(`${PAGE}?motion=lite`);
    await expect(page.locator('html')).toHaveClass(/motion-lite/);
    await page.waitForTimeout(300);
    await scrollSectionTo(page, 'envelope', 0.75);
    await expect(page.locator('#envelope')).toHaveAttribute('data-build-state', 'done');
    await expect.poll(() => minHoistOpacity(page, 'envelope'), { timeout: 600 }).toBe(1);
    await expect(page.locator('.build-scaffold')).toHaveCount(0);
  });
});

test.describe('Build Meter', () => {
  test('follows the scroll from 000 % to 100 %', async ({ page }) => {
    await page.goto(PAGE);
    const readout = isDesktop(page)
      ? page.locator('.build-meter__readout [data-meter-percent]')
      : page.locator('.build-meter__now [data-meter-percent]');
    await expect(readout).toHaveText('000 %');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(readout).toHaveText('100 %');
    const meter = page.getByRole('meter', { name: 'Build progress' });
    await expect(meter).toHaveAttribute('aria-valuenow', '100');
    if (!isDesktop(page)) {
      await expect(page.locator('.build-meter__now [data-meter-stage]')).toHaveText('Handover');
    }
  });

  test('its stage ticks are links to the sections', async ({ page }) => {
    test.skip(!isDesktop(page), 'The gauge is the desktop view');
    await page.goto(PAGE);
    const nav = page.getByRole('navigation', { name: 'Build stages' });
    await nav.getByRole('link', { name: 'Envelope · 55 %' }).click();
    await expect(page).toHaveURL(/#envelope$/);
    await expect(nav.getByRole('link', { name: 'Envelope · 55 %' })).toHaveAttribute(
      'aria-current',
      'step',
    );
    expect(await minHoistOpacity(page, 'envelope')).toBe(1);
  });

  test('uses the page language', async ({ page }) => {
    await page.goto('/lt/dev/motion');
    await expect(page.getByRole('meter', { name: 'Statybos eiga' })).toHaveCount(1);
    await expect(page.locator('#envelope [data-build-label]')).toHaveText(
      'Etapas 03 · Atitvaros · 55 %',
    );
  });
});

test.describe('pinned storytelling (scrub)', () => {
  test('pins on desktop and steps through with the scroll', async ({ page }) => {
    await page.goto(PAGE);
    await prime(page); // the pin is prepared once the reader starts scrolling
    await page.waitForTimeout(900);
    if (!isDesktop(page)) {
      await scrollThrough(page);
      await expect(page.locator('.pin-spacer')).toHaveCount(0);
      expect(await minHoistOpacity(page, 'structure')).toBe(1);
      return;
    }
    await expect(page.locator('.pin-spacer')).toHaveCount(1);
    const steps = page.locator('#structure [data-build-step]');
    await scrollSectionTo(page, 'structure', 0);
    await page.waitForTimeout(300);
    const spacer = await page.locator('.pin-spacer').evaluate((el) => el.getBoundingClientRect());
    const vh = page.viewportSize()!.height;
    // Scroll 40 % of the way through the 300 vh pin: the third step is active.
    await page.evaluate(({ top, vh }) => window.scrollTo(0, window.scrollY + top + vh * 3 * 0.4), {
      top: spacer.top,
      vh,
    });
    await expect(steps.nth(2)).toHaveAttribute('aria-current', 'step');
    expect(await minHoistOpacity(page, 'structure')).toBe(1);
  });
});

test.describe('404', () => {
  test('scaffolding goes up around the message and stays up', async ({ page }) => {
    test.skip(!isDesktop(page), 'Checked once');
    await page.goto('/en/no-such-page');
    const heading = page.getByRole('heading', { name: "This page isn't built yet." });
    await expect(heading).toBeVisible();
    await expect(page.locator('#not-found .build-scaffold')).toHaveCount(1, { timeout: 3000 });
    await page.waitForTimeout(2000);
    await expect(page.locator('#not-found .build-scaffold')).toHaveCount(1);
    await expect(heading).toHaveCSS('opacity', '1');
  });
});

test.describe('before the reader scrolls', () => {
  test('GSAP is not loaded and nothing on screen is hidden', async ({ page }) => {
    const scripts: string[] = [];
    page.on('response', (r) => r.request().resourceType() === 'script' && scripts.push(r.url()));
    await page.goto(PAGE);
    await page.waitForTimeout(1500);
    const gsapLoaded = await page.evaluate(() => 'gsap' in window || 'gsapVersions' in window);
    expect(gsapLoaded).toBe(false);
    // Everything in the first viewport is complete.
    const hidden = await page.evaluate(
      () =>
        [...document.querySelectorAll<HTMLElement>('[data-hoist]')]
          .filter((el) => el.getBoundingClientRect().top < window.innerHeight)
          .filter((el) => getComputedStyle(el).opacity !== '1').length,
    );
    expect(hidden).toBe(0);
  });
});
