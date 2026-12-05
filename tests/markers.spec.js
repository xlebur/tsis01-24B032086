// Mirrors the course's automated checks (TSIS #01 Submission Guide, "Website rules for automated checks").
import { test, expect } from '@playwright/test';

const LANGS = ['kk', 'ru', 'en'];
const SECTIONS = ['intro', 'education', 'subjects', 'activities', 'projects', 'plans', 'contact', 'privacy'];

test.describe('course checker markers', () => {
  for (const width of [1280, 375]) {
    test(`lang buttons visible at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      for (const l of LANGS) await expect(page.getByTestId(`lang-${l}`)).toBeVisible();
    });
  }

  test('html lang follows button', async ({ page }) => {
    await page.goto('/');
    for (const l of ['kk', 'en', 'ru']) {
      await page.getByTestId(`lang-${l}`).click();
      await expect(page.locator('html')).toHaveAttribute('lang', l);
    }
  });

  test('all 8 sections present', async ({ page }) => {
    await page.goto('/');
    for (const s of SECTIONS) await expect(page.locator(`[data-section="${s}"]`)).toHaveCount(1);
  });

  test('head meta: charset, viewport, title', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('meta[charset]')).toHaveAttribute('charset', /utf-8/i);
    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute('content', /width=device-width/);
    expect((await page.title()).trim().length).toBeGreaterThan(5);
  });

  test('every img has alt', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('img:not([alt])')).toHaveCount(0);
  });

  test('no http:// assets or links', async ({ page }) => {
    const insecure = [];
    page.on('request', (r) => { if (r.url().startsWith('http://') && !r.url().startsWith('http://127.0.0.1')) insecure.push(r.url()); });
    await page.goto('/');
    const html = await page.content();
    expect(html).not.toMatch(/(src|href|action)="http:\/\//);
    expect(insecure).toEqual([]);
  });
});
