// Scroll-driven particle cloud (FR-11, US-05) and its graceful fallbacks.
import { test, expect } from '@playwright/test';

const canvas = (page) => page.locator('#particles');

test.describe('particles', () => {
  test('canvas animates on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(canvas(page)).toHaveAttribute('data-state', 'animated', { timeout: 15_000 });
    await expect(canvas(page)).toHaveAttribute('data-shape', 'lock');
  });

  test('AC-08 scroll to activities shows camera', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(canvas(page)).toHaveAttribute('data-state', 'animated', { timeout: 15_000 });
    await page.locator('#activities').evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await expect(canvas(page)).toHaveAttribute('data-shape', 'camera');
  });

  test('the sport part of activities shows the ball, the end shows the knight', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(canvas(page)).toHaveAttribute('data-state', 'animated', { timeout: 15_000 });
    const lineAt = async (frac) => page.evaluate((f) => {
      const a = document.getElementById('activities').getBoundingClientRect();
      // put the reading line (30% of the viewport) at the given fraction of the activities section
      window.scrollTo({ top: scrollY + a.top + a.height * f - innerHeight * 0.3, behavior: 'instant' });
    }, frac);
    await lineAt(0.7);
    await expect(canvas(page)).toHaveAttribute('data-shape', 'ball');
    await lineAt(1.0);
    await expect(canvas(page)).toHaveAttribute('data-shape', 'knight');
  });

  test('AC-09 reduced motion shows a static lock and the content stays visible', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(canvas(page)).toHaveAttribute('data-state', 'static', { timeout: 15_000 });
    await expect(canvas(page)).toHaveAttribute('data-shape', 'lock');
    await page.locator('#activities').evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await page.waitForTimeout(300);
    await expect(canvas(page)).toHaveAttribute('data-shape', 'lock');
    await expect(page.locator('#activities h2')).toBeVisible();
  });

  test('three load failure is graceful', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/three.module.min.js', (r) => r.abort());
    await page.goto('/');
    await expect(canvas(page)).toHaveAttribute('data-state', 'off', { timeout: 15_000 });
    await expect(canvas(page)).toBeHidden();
    await page.getByTestId('lang-en').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    expect(errors).toEqual([]);
  });

  test('canvas does not cause horizontal scroll at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    await expect(canvas(page)).toHaveAttribute('data-state', /animated|off/, { timeout: 15_000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  });

  test('every shape gives count points inside the [-1,1] cube', async ({ page }) => {
    await page.goto('/');
    const report = await page.evaluate(async () => {
      const { sampleShape } = await import('/js/shapes.js');
      return ['lock', 'unlock', 'camera', 'ball', 'knight'].map((name) => {
        const p = sampleShape(name, 500);
        let max = 0;
        for (const v of p) max = Math.max(max, Math.abs(v));
        return { name, length: p.length, max, finite: p.every(Number.isFinite) };
      });
    });
    for (const r of report) {
      expect(r.length, r.name).toBe(1500);
      expect(r.max, r.name).toBeLessThanOrEqual(1);
      expect(r.max, r.name).toBeGreaterThan(0.5);
      expect(r.finite, r.name).toBe(true);
    }
  });
});

test.describe('without WebGL', () => {
  test('page works without WebGL', async ({ playwright, browserName, baseURL }) => {
    test.skip(browserName !== 'chromium', 'these launch flags exist only in Chromium');
    const browser = await playwright.chromium.launch({ args: ['--disable-webgl', '--disable-3d-apis'] });
    try {
      const page = await browser.newPage({ baseURL, viewport: { width: 375, height: 800 } });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto('/');
      expect(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))).toBe(false);
      await expect(canvas(page)).toHaveAttribute('data-state', 'off', { timeout: 15_000 });
      await page.getByTestId('menu').click();
      await page.locator('#nav a[href="#contact"]').click();
      await expect(page.locator('#contact h2')).toBeInViewport();
      expect(errors).toEqual([]);
    } finally {
      await browser.close();
    }
  });
});
