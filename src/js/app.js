// Language switching and page behaviour. All text comes from i18n.js.
import { LANGS, DEFAULT_LANG, dict } from './i18n.js';

const STORAGE_KEY = 'lang';

/**
 * Picks the language to show on first load.
 * Order: ?lang= parameter, then the stored choice, then the browser language, then the default.
 */
export function resolveInitialLang(search, stored, navLang) {
  const fromUrl = new URLSearchParams(search || '').get('lang');
  if (LANGS.includes(fromUrl)) return fromUrl;
  if (LANGS.includes(stored)) return stored;
  const nav = String(navLang || '').slice(0, 2).toLowerCase();
  if (LANGS.includes(nav)) return nav;
  return DEFAULT_LANG;
}

/** Shows the whole page in `lang` and remembers the choice. */
export function applyLang(lang) {
  if (!LANGS.includes(lang)) lang = DEFAULT_LANG;
  const t = dict[lang];

  document.documentElement.lang = lang;
  document.title = t['meta.title'];
  document.querySelector('meta[name="description"]')?.setAttribute('content', t['meta.description']);

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const value = t[el.dataset.i18n];
    if (value !== undefined) el.textContent = value;
  });

  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    for (const pair of el.dataset.i18nAttr.split(';').filter(Boolean)) {
      const [attr, key] = pair.split(':');
      if (t[key] !== undefined) el.setAttribute(attr, t[key]);
    }
  });

  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
  });

  try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* storage may be blocked; the page still works */ }
  document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
}

function readStored() {
  try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
}

function init() {
  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => applyLang(btn.dataset.lang));
  });
  applyLang(resolveInitialLang(location.search, readStored(), navigator.language));
}

init();
