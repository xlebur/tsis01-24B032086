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

  // Each section owns one shape; the reading line sits 30% down the viewport.
  const STORY = [
    ['intro', 'lock'], ['education', 'unlock'], ['subjects', 'unlock'], ['activities', 'ball'],
    ['projects', 'camera'], ['plans', 'knight'], ['contact', 'lock'], ['privacy', 'lock'],
  ];
  const putLineIn = (page, id, frac) => page.evaluate(([i, f]) => {
    const r = document.getElementById(i).getBoundingClientRect();
    window.scrollTo({ top: scrollY + r.top + r.height * f - innerHeight * 0.3, behavior: 'instant' });
  }, [id, frac]);

  test('AC-08 scroll to projects shows camera', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(canvas(page)).toHaveAttribute('data-state', 'animated', { timeout: 15_000 });
    await putLineIn(page, 'projects', 0.5);
    await expect(canvas(page)).toHaveAttribute('data-shape', 'camera');
  });

  test('every section holds its shape fully formed in the middle (no morph while reading)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(canvas(page)).toHaveAttribute('data-state', 'animated', { timeout: 15_000 });
    for (const [id, shape] of STORY) {
      await putLineIn(page, id, 0.5);
      await expect(canvas(page), id).toHaveAttribute('data-shape', shape);
      await expect(canvas(page), id).toHaveAttribute('data-morph', '0');
    }
  });

  test('shapes change only near section borders, over at least a third of the screen', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(canvas(page)).toHaveAttribute('data-state', 'animated', { timeout: 15_000 });
    // Walk across the activities → projects border (ball → camera) in 20px steps and measure the morph zone.
    const border = await page.evaluate(() => document.getElementById('projects').getBoundingClientRect().top + scrollY);
    // The walk runs inside the page in one call: a round trip per step is too slow for WebKit on Windows.
    const morphing = await page.evaluate(async (from) => {
      const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const el = document.getElementById('particles');
      const hits = [];
      for (let y = from - 500; y <= from + 500; y += 20) {
        window.scrollTo({ top: y - 900 * 0.3, behavior: 'instant' });
        await frame();
        const m = Number(el.getAttribute('data-morph'));
        if (m > 0 && m < 1) hits.push(y);
      }
      return hits;
    }, border);
    expect(morphing.length).toBeGreaterThan(0);
    const zone = morphing[morphing.length - 1] - morphing[0];
    expect(zone).toBeGreaterThanOrEqual(900 / 3);
    expect(zone).toBeLessThanOrEqual(900 * 0.6);
  });

  test('sections that own a shape are tall enough to hold it on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    for (const [id] of STORY.slice(1)) {
      const h = await page.locator(`#${id}`).evaluate((el) => el.getBoundingClientRect().height);
      expect(h, id).toBeGreaterThanOrEqual(900 * 0.75);
    }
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
