// Language persistence, navigation, mobile menu and responsive layout (US-01, US-03, NFR-01, NFR-02).
import { test, expect } from '@playwright/test';

const dictFor = (page, lang) => page.evaluate(async (l) => (await import('/js/i18n.js')).dict[l], lang);

test.describe('language', () => {
  test('AC-01 switch to kk shows Kazakh text and lang=kk', async ({ page }) => {
    await page.goto('/?lang=ru');
    await page.getByTestId('lang-kk').click();
    const kk = await dictFor(page, 'kk');
    await expect(page.locator('html')).toHaveAttribute('lang', 'kk');
    await expect(page.locator('h1')).toHaveText(kk['intro.title']);
    await expect(page.locator('#subjects h2')).toHaveText(kk['subj.title']);
    await expect(page).toHaveTitle(kk['meta.title']);
  });

  test('AC-02 language persists after reload', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('lang-en').click();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('?lang=en overrides the stored choice', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('lang-kk').click();
    await page.goto('/?lang=en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test.describe('with a German browser', () => {
    test.use({ locale: 'de-DE' });
    test('invalid ?lang=xx falls back to ru', async ({ page }) => {
      await page.goto('/?lang=xx');
      await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
    });
  });

  test('language switch keeps the reader at the same place', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/?lang=ru');
    await page.locator('#activities').evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
    const before = await page.locator('#activities').evaluate((el) => el.getBoundingClientRect().top);
    // Real mouse click at the button's on-screen position. Playwright's locator.click()/hover() first
    // "scrolls the element into view", which wrongly moves the page for elements in a sticky header.
    const box = await page.getByTestId('lang-kk').boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page.locator('html')).toHaveAttribute('lang', 'kk');
    const after = await page.locator('#activities').evaluate((el) => el.getBoundingClientRect().top);
    expect(Math.abs(after - before)).toBeLessThanOrEqual(2);
  });
});

test.describe('navigation', () => {
  test('desktop: nav links visible, menu button hidden', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.getByTestId('menu')).toBeHidden();
    await expect(page.locator('#nav a[href="#subjects"]')).toBeVisible();
  });

  test('AC-04 menu at 375px opens the section links without horizontal scroll', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    const menu = page.getByTestId('menu');
    await expect(menu).toBeVisible();
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#nav a[href="#subjects"]')).toBeHidden();
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#nav a[href="#subjects"]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  });

  test('AC-05 tapping a nav link scrolls to the section and closes the menu', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    await page.getByTestId('menu').click();
    await page.locator('#nav a[href="#subjects"]').click();
    await expect(page.locator('#subjects h2')).toBeInViewport();
    await expect(page.getByTestId('menu')).toHaveAttribute('aria-expanded', 'false');
  });

  test('Escape closes the mobile menu and returns focus to the button', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    await page.getByTestId('menu').click();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('menu')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByTestId('menu')).toBeFocused();
  });

  for (const lang of ['kk', 'ru', 'en']) {
    test(`no horizontal scroll at 375px in ${lang}`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 800 });
      await page.goto(`/?lang=${lang}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    });
  }
});

test.describe('404 page', () => {
  test('404 page has language buttons, switches language and links home', async ({ page }) => {
    await page.goto('/404.html');
    for (const l of ['kk', 'ru', 'en']) await expect(page.getByTestId(`lang-${l}`)).toBeVisible();
    await page.getByTestId('lang-en').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('a[href="/"]').first()).toBeVisible();
    expect((await page.title()).trim().length).toBeGreaterThan(5);
  });
});
