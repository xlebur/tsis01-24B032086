// Owner content (US-01, FR-02, NFR-06 privacy): name, photo, projects and 3D work in every language.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const LANGS = ['kk', 'ru', 'en'];
const MEDIA_BUDGET = 3 * 1024 * 1024; // per file, so the page stays light on mobile data

test.describe('owner content', () => {
  for (const lang of LANGS) {
    test(`name, photo and projects are shown in ${lang}`, async ({ page }) => {
      await page.goto(`/?lang=${lang}`);
      await expect(page.locator('.intro .name')).toHaveText('Omar Urazakov');
      const photo = page.locator('.intro img.avatar');
      await expect(photo).toBeVisible();
      await expect(photo).toHaveAttribute('alt', /\S/);
      await expect(photo).toHaveAttribute('width', /\d+/);
      await expect(photo).toHaveAttribute('height', /\d+/);
      expect(await photo.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);

      const projects = page.locator('#projects .project');
      await expect(projects).toHaveCount(2);
      for (const title of await projects.locator('h4').allTextContents()) expect(title.trim()).not.toBe('');
      // Every software project links to its public source code.
      for (const project of await projects.all()) {
        const link = project.locator('a[href^="https://github.com/xlebur/"]');
        await expect(link).toHaveCount(1);
        await expect(link).not.toHaveText(/^\s*$/);
      }
      await expect(page.locator('[data-i18n^="proj.trainer"], [data-i18n^="proj.edu"]')).toHaveCount(0);
      await expect(page.locator('#projects [data-i18n="proj.soon"]')).toHaveCount(0);

      const works = page.locator('#projects .work');
      await expect(works).toHaveCount(6);
      await expect(works.locator('figcaption')).toHaveCount(6);
      for (const caption of await works.locator('figcaption').allTextContents()) expect(caption.trim()).not.toBe('');
    });

    test(`the lyceum years are grades 7–11 in ${lang}`, async ({ page }) => {
      await page.goto(`/?lang=${lang}`);
      await expect(page.locator('[data-i18n="edu.school.years"]')).toHaveText(/(^|\D)7–11(\D|$)/);
    });

    test(`chess rank and TETR.IO ranking are shown in ${lang}`, async ({ page }) => {
      await page.goto(`/?lang=${lang}`);
      await expect(page.locator('#activities [data-i18n="act.chess"]')).toHaveText(/(^|\D)2(\D|$)/);
      await expect(page.locator('#activities [data-i18n="act.tetrio"]')).toHaveText(/TETR\.IO.*(^|\D)19(\D|$)/);
      await expect(page.locator('#activities a[data-i18n="act.tetrio"]')).toHaveAttribute('href', 'https://ch.tetr.io/u/xleby');
    });

    test(`football and volleyball results are shown in ${lang}`, async ({ page }) => {
      await page.goto(`/?lang=${lang}`);
      await expect(page.locator('#activities [data-i18n="act.football"]')).toHaveText(/(^|\D)2(\D|$)|two|екі|двукрат/i);
      await expect(page.locator('#activities [data-i18n="act.volley"]')).toHaveText(/(^|\D)3|III|3rd/);
      await expect(page.locator('#activities [data-i18n="act.volley"]')).toHaveText(/2024/);
    });

    test(`the geography olympiad silver is shown in ${lang}`, async ({ page }) => {
      await page.goto(`/?lang=${lang}`);
      await expect(page.locator('#activities [data-i18n="act.geo"]')).toHaveText(/географ|geograph/i);
      await expect(page.locator('#activities [data-i18n="act.geo"]')).toHaveText(/серебр|күміс|silver/i);
    });
  }

  test('3D videos: muted, inline, poster, lazy, no autoplay attribute', async ({ page }) => {
    await page.goto('/');
    const videos = page.locator('#projects video');
    await expect(videos).toHaveCount(5);
    for (const v of await videos.all()) {
      await expect(v).toHaveAttribute('poster', /\.(webp|jpg)$/);
      await expect(v).toHaveAttribute('preload', 'none');
      await expect(v).toHaveAttribute('playsinline', '');
      await expect(v).not.toHaveAttribute('autoplay', '');
      expect(await v.evaluate((el) => el.muted)).toBe(true);
    }
  });

  test('video files are not requested until the video is near the screen', async ({ page }) => {
    await page.goto('/');
    const sources = page.locator('#projects video source');
    await expect(sources).toHaveCount(10);
    for (const src of await sources.all()) await expect(src).not.toHaveAttribute('src', /.+/);
    await page.locator('#projects video').first().scrollIntoViewIfNeeded();
    await expect(sources.first()).toHaveAttribute('src', /^media\/hex-head\.webm$/);
  });

  test('videos play when scrolled into view and pause when scrolled away', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', "Playwright's WebKit build for Windows has no working video backend; Safari is checked by hand");
    await page.goto('/');
    const video = page.locator('#projects video').first();
    await video.scrollIntoViewIfNeeded();
    await expect.poll(() => video.evaluate((el) => !el.paused), { timeout: 10_000 }).toBe(true);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(() => video.evaluate((el) => el.paused)).toBe(true);
  });

  test('reduced motion: videos do not start by themselves', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/');
    const video = page.locator('#projects video').first();
    await video.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    expect(await video.evaluate((el) => el.paused)).toBe(true);
    await context.close();
  });

  test('media files are small and carry no EXIF/GPS metadata', async () => {
    const dir = path.resolve('src', 'media');
    const files = fs.readdirSync(dir);
    expect(files.length).toBeGreaterThanOrEqual(5);
    for (const f of files) {
      const buf = fs.readFileSync(path.join(dir, f));
      expect(buf.length, f).toBeLessThan(MEDIA_BUDGET);
      if (/\.(jpe?g|webp)$/.test(f)) expect(buf.includes(Buffer.from('Exif')), `${f} has EXIF`).toBe(false);
    }
  });
});
