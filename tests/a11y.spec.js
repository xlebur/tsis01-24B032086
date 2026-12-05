// Keyboard access and automated accessibility audit (US-07, NFR-03).
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('accessibility', () => {
  test('AC-11 keyboard path reaches skip link, languages and navigation with visible focus', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Safari/WebKit does not Tab to links by default (system setting), so this path is checked in Chromium and Firefox');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.locator('a.skip')).toBeFocused();

    const wanted = new Set(['lang-kk', 'lang-ru', 'lang-en', 'nav:#intro', 'nav:#subjects', 'nav:#privacy']);
    const outlines = [];
    for (let i = 0; i < 25 && wanted.size; i++) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => {
        const el = document.activeElement;
        return {
          id: el.dataset.testid || (el.closest('#nav') ? `nav:${el.getAttribute('href')}` : el.tagName),
          outline: getComputedStyle(el).outlineStyle,
        };
      });
      wanted.delete(info.id);
      outlines.push(info.outline);
    }
    expect([...wanted]).toEqual([]);
    expect(outlines.every((o) => o !== 'none')).toBe(true);
  });

  for (const lang of ['kk', 'ru', 'en']) {
    test(`axe: no serious or critical violations (${lang})`, async ({ page }) => {
      await page.goto(`/?lang=${lang}`);
      const results = await new AxeBuilder({ page }).analyze();
      const bad = results.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
      expect(bad.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
    });
  }
});
