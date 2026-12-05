// Language switching and page behaviour. All text comes from i18n.js.
import { LANGS, DEFAULT_LANG, dict } from './i18n.js';
import { initContactForm } from './contact-form.js';
import { initVideos } from './videos.js';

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
  const titleKey = document.documentElement.dataset.titleKey || 'meta.title';

  document.documentElement.lang = lang;
  document.title = t[titleKey];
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

/**
 * The section the reader is looking at: the first one that shows more than a thin strip below the header.
 * (After an anchor jump, scroll-padding leaves a few pixels of the previous section visible; that strip is ignored.)
 */
const MIN_VISIBLE_PX = 48;
function anchorSection() {
  const sections = [...document.querySelectorAll('[data-section]')];
  const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0;
  return sections.find((s) => s.getBoundingClientRect().bottom > headerBottom + MIN_VISIBLE_PX) || null;
}

/** Switches language without moving the reader: the section at the top stays exactly where it was. */
function switchLang(lang) {
  const anchor = anchorSection();
  const before = anchor?.getBoundingClientRect().top;
  applyLang(lang);
  if (anchor) {
    const shift = anchor.getBoundingClientRect().top - before;
    if (shift) window.scrollBy({ top: shift, behavior: 'instant' });
  }
}

function readStored() {
  try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
}

function initMenu() {
  const button = document.querySelector('[data-testid="menu"]');
  const nav = document.getElementById('nav');
  if (!button || !nav) return;
  const setOpen = (open) => {
    button.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };
  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      button.focus();
    }
  });
}

/** Loads the particle cloud only after the page itself has loaded, so it never delays the content. */
function initParticlesLater() {
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const start = () => import('./particles.js')
    .then((module) => module.initParticles(canvas))
    .catch(() => { canvas.dataset.state = 'off'; });
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}

function init() {
  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => switchLang(btn.dataset.lang));
  });
  initMenu();
  initContactForm(document.getElementById('contact-form'));
  applyLang(resolveInitialLang(location.search, readStored(), navigator.language));
  initVideos();
  initParticlesLater();
}

init();
