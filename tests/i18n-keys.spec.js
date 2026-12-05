// The three dictionaries must stay in sync: a missing key would leave the previous language on screen.
import { test, expect } from '@playwright/test';

test.describe('i18n dictionary', () => {
  test('i18n keys are identical across kk/ru/en', async ({ page }) => {
    await page.goto('/');
    const report = await page.evaluate(async () => {
      const { dict, LANGS, DEFAULT_LANG } = await import('/js/i18n.js');
      const keys = Object.fromEntries(LANGS.map((l) => [l, Object.keys(dict[l]).sort()]));
      const empty = LANGS.flatMap((l) => Object.entries(dict[l]).filter(([, v]) => typeof v !== 'string' || !v.trim()).map(([k]) => `${l}:${k}`));
      return { LANGS, DEFAULT_LANG, keys, empty };
    });
    expect(report.LANGS).toEqual(['kk', 'ru', 'en']);
    expect(report.DEFAULT_LANG).toBe('ru');
    expect(report.keys.kk.length).toBeGreaterThan(30);
    expect(report.keys.kk).toEqual(report.keys.ru);
    expect(report.keys.en).toEqual(report.keys.ru);
    expect(report.empty).toEqual([]);
  });

  test('kk uses Kazakh letters', async ({ page }) => {
    await page.goto('/');
    const kkText = await page.evaluate(async () => {
      const { dict } = await import('/js/i18n.js');
      return Object.values(dict.kk).join(' ');
    });
    expect(kkText).toMatch(/[әғқңөұүһі]/i);
  });

  test('every data-i18n key in the page exists in the dictionary', async ({ page }) => {
    await page.goto('/');
    const missing = await page.evaluate(async () => {
      const { dict } = await import('/js/i18n.js');
      const used = [...document.querySelectorAll('[data-i18n]')].map((e) => e.dataset.i18n);
      const attrs = [...document.querySelectorAll('[data-i18n-attr]')].flatMap((e) =>
        e.dataset.i18nAttr.split(';').filter(Boolean).map((p) => p.split(':')[1]));
      return [...used, ...attrs].filter((k) => !(k in dict.ru));
    });
    expect(missing).toEqual([]);
  });
});
