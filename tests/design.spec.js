// Visual design (owner feedback 2026-12-05): no terminal styling, a readable self-hosted font that covers Kazakh.
import { test, expect } from '@playwright/test';

const PAGES = ['/', '/404.html'];

test.describe('design', () => {
  for (const url of PAGES) {
    test(`no terminal leftovers on ${url}`, async ({ page }) => {
      await page.goto(url);
      await expect(page.locator('.cmd, .prompt')).toHaveCount(0);
      const mono = await page.evaluate(() => [...document.querySelectorAll('body *')]
        .filter((el) => /mono|consolas|courier|cascadia/i.test(getComputedStyle(el).fontFamily))
        .map((el) => el.tagName + (el.className ? '.' + el.className : '')));
      expect(mono).toEqual([]);
      const pseudo = await page.evaluate(() => [...document.querySelectorAll('body *')]
        .map((el) => getComputedStyle(el, '::before').content)
        .filter((c) => /^"(\$|\.\/|> )/.test(c)));
      expect(pseudo).toEqual([]);
    });
  }

  test('text is set in the self-hosted Inter font', async ({ page }) => {
    await page.goto('/?lang=kk');
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toMatch(/^"?Inter/);
    const loaded = await page.evaluate(() => [...document.fonts].filter((f) => f.family.replace(/"/g, '') === 'Inter' && f.status === 'loaded').length);
    expect(loaded).toBeGreaterThan(0);
  });

  test('Inter draws every Kazakh letter itself (no fallback font)', async ({ page }) => {
    await page.goto('/?lang=kk');
    await page.evaluate(() => document.fonts.load('40px Inter', 'ӘәҒғҚқҢңӨөҰұҮүҺһІі'));
    // If Inter lacks a glyph, the two fallbacks below would draw it at different widths.
    const widths = await page.evaluate(() => {
      const c = document.createElement('canvas').getContext('2d');
      const text = 'ӘәҒғҚқҢңӨөҰұҮүҺһІі';
      return ['monospace', 'serif'].map((fb) => { c.font = `40px Inter, ${fb}`; return c.measureText(text).width; });
    });
    expect(widths[0]).toBeCloseTo(widths[1], 3);
  });

  for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
    test(`headings never split a word (${w}px, all languages)`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      for (const lang of ['kk', 'ru', 'en']) {
        await page.goto(`/?lang=${lang}`);
        await page.evaluate(() => document.fonts.ready);
        const bad = await page.evaluate(() => [...document.querySelectorAll('h1, h2:not(.visually-hidden)')]
          .filter((el) => getComputedStyle(el).overflowWrap !== 'normal' || el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.textContent.trim()));
        expect(bad, lang).toEqual([]);
      }
    });
  }

  test('body text is comfortable to read', async ({ page }) => {
    await page.goto('/');
    const p = await page.locator('.intro .lead').evaluate((el) => {
      const s = getComputedStyle(el);
      return { size: parseFloat(s.fontSize), line: parseFloat(s.lineHeight) / parseFloat(s.fontSize) };
    });
    expect(p.size).toBeGreaterThanOrEqual(17);
    expect(p.line).toBeGreaterThanOrEqual(1.5);
  });

  for (const [width, perRow] of [[1440, 2], [768, 2], [390, 1]]) {
    test(`3D works sit ${perRow} per row at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const tops = await page.locator('#projects .work').evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
      expect(tops.length).toBe(6);
      expect(tops.filter((t) => t === tops[0]).length).toBe(perRow);
    });
  }
});
