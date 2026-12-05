// Contact form (FR-08, US-04, NFR-05). Local runs store into the SQLite file made by global-setup.js.
import { test, expect } from '@playwright/test';
import { DatabaseSync } from 'node:sqlite';
import { TEST_DB } from './global-setup.js';

const live = !!process.env.BASE_URL;
const dictFor = (page, lang) => page.evaluate(async (l) => (await import('/js/i18n.js')).dict[l], lang);
const rowsWith = (message) => {
  const db = new DatabaseSync(TEST_DB);
  try {
    return db.prepare('SELECT name, email, lang FROM messages WHERE message = ?').all(message);
  } finally {
    db.close();
  }
};
const unique = (label) => `${label} ${Date.now()} ${Math.random().toString(36).slice(2, 8)} — тест`;

async function fill(page, { name = 'Тест Тестов', email = 'tester@example.com', message }) {
  await page.locator('#contact-name').fill(name);
  await page.locator('#contact-email').fill(email);
  await page.locator('#contact-message').fill(message);
}

test.describe('contact form', () => {
  test.skip(live, 'stores real rows; the live form is checked by hand (docs/04_testing.md)');

  test('AC-06 valid submit shows success in current language and stores row', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('lang-kk').click();
    const kk = await dictFor(page, 'kk');
    const message = unique('AC-06');
    await fill(page, { message });
    await page.locator('#contact-form button[type="submit"]').click();
    await expect(page.locator('#form-status')).toHaveText(kk['form.ok']);
    const rows = rowsWith(message);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ name: 'Тест Тестов', email: 'tester@example.com', lang: 'kk' });
    await expect(page.locator('#contact-message')).toHaveValue('');
  });

  test('AC-07 invalid email shows localized error and stores nothing', async ({ page }) => {
    await page.goto('/?lang=ru');
    const ru = await dictFor(page, 'ru');
    const message = unique('AC-07');
    await fill(page, { email: 'a@b', message });
    await page.locator('#contact-form button[type="submit"]').click();
    await expect(page.locator('#err-email')).toHaveText(ru['form.err.email_invalid']);
    await expect(page.locator('#contact-email')).toHaveAttribute('aria-invalid', 'true');
    expect(rowsWith(message)).toHaveLength(0);
  });

  test('validation error re-renders on language switch', async ({ page }) => {
    await page.goto('/?lang=ru');
    await fill(page, { name: '', message: 'short' });
    await page.locator('#contact-form button[type="submit"]').click();
    const ru = await dictFor(page, 'ru');
    await expect(page.locator('#err-name')).toHaveText(ru['form.err.name_required']);
    await page.getByTestId('lang-en').click();
    const en = await dictFor(page, 'en');
    await expect(page.locator('#err-name')).toHaveText(en['form.err.name_required']);
    await expect(page.locator('#err-message')).toHaveText(en['form.err.message_length']);
  });

  test('second submit within 60s is rate limited', async ({ page }) => {
    await page.goto('/?lang=en');
    const en = await dictFor(page, 'en');
    await fill(page, { message: unique('rate 1') });
    await page.locator('#contact-form button[type="submit"]').click();
    await expect(page.locator('#form-status')).toHaveText(en['form.ok']);
    const second = unique('rate 2');
    await fill(page, { message: second });
    await page.locator('#contact-form button[type="submit"]').click();
    await expect(page.locator('#form-status')).toHaveText(en['form.err.rate_limited']);
    expect(rowsWith(second)).toHaveLength(0);
  });

  test('global cap: 20 messages in the last 10 minutes → 429 even with a fresh session', async ({ page }) => {
    // The session limit alone is bypassed by dropping the cookie; the cap counts stored rows instead.
    const db = new DatabaseSync(TEST_DB);
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    try {
      db.exec(`CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT, name VARCHAR(80) NOT NULL,
        email VARCHAR(120) NOT NULL, message TEXT NOT NULL, lang CHAR(2) NOT NULL, created_at DATETIME NOT NULL)`);
      const insert = db.prepare("INSERT INTO messages (name, email, message, lang, created_at) VALUES ('Flood', 'flood@example.com', 'flood row for the cap test', 'en', ?)");
      for (let i = 0; i < 20; i++) insert.run(now);
      await page.goto('/?lang=en');
      const en = await dictFor(page, 'en');
      const message = unique('over the cap');
      await fill(page, { message });
      await page.locator('#contact-form button[type="submit"]').click();
      await expect(page.locator('#form-status')).toHaveText(en['form.err.rate_limited']);
      expect(rowsWith(message)).toHaveLength(0);
    } finally {
      db.exec("DELETE FROM messages WHERE email = 'flood@example.com'");
      db.close();
    }
  });

  test('button disabled while request in flight', async ({ page }) => {
    await page.goto('/?lang=ru');
    let release;
    const gate = new Promise((r) => { release = r; });
    await page.route('**/api/contact.php', async (route) => { await gate; await route.continue(); });
    await fill(page, { message: unique('in flight') });
    const button = page.locator('#contact-form button[type="submit"]');
    await button.click();
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute('aria-busy', 'true');
    release();
    await expect(button).toBeEnabled();
  });

  test('missing csrf token → 403', async ({ page }) => {
    await page.goto('/');
    await page.request.get('/api/csrf.php');
    const res = await page.request.post('/api/contact.php', {
      data: { name: 'X', email: 'x@example.com', message: unique('no token') },
    });
    expect(res.status()).toBe(403);
    expect(await res.json()).toEqual({ ok: false, errors: ['csrf'] });
  });

  test('wrong csrf token → 403', async ({ page }) => {
    await page.goto('/');
    await page.request.get('/api/csrf.php');
    const res = await page.request.post('/api/contact.php', {
      data: { name: 'X', email: 'x@example.com', message: unique('bad token'), token: 'f'.repeat(64) },
    });
    expect(res.status()).toBe(403);
  });

  test('honeypot filled → ok, no row', async ({ page }) => {
    await page.goto('/');
    const { token } = await (await page.request.get('/api/csrf.php')).json();
    expect(token).toMatch(/^[0-9a-f]{64}$/);
    const message = unique('honeypot');
    const res = await page.request.post('/api/contact.php', {
      data: { name: 'Bot', email: 'bot@example.com', message, website: 'https://spam.example', token },
    });
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(rowsWith(message)).toHaveLength(0);
  });

  test('message with HTML is stored as plain text and the reply is JSON', async ({ page }) => {
    await page.goto('/');
    const { token } = await (await page.request.get('/api/csrf.php')).json();
    const message = unique('<script>alert(1)</script> \' OR 1=1 --');
    const res = await page.request.post('/api/contact.php', { data: { name: 'Q', email: 'q@example.com', message, lang: 'en', token } });
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/json');
    expect(rowsWith(message)).toHaveLength(1);
  });

  test('GET contact.php → 405', async ({ request }) => {
    const res = await request.get('/api/contact.php');
    expect(res.status()).toBe(405);
  });

  test('direct request to api/lib.php is denied', async ({ request }) => {
    for (const file of ['lib.php', 'config.php', 'config.example.php']) {
      const res = await request.get(`/api/${file}`);
      const body = await res.text();
      expect(res.status() !== 200 || body.trim() === '', `${file}: ${res.status()} ${body.slice(0, 80)}`).toBe(true);
    }
  });
});
