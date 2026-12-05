// Contact form: sends JSON to api/contact.php and shows the server's error codes in the current language.
import { dict, DEFAULT_LANG } from './i18n.js';

const FIELD_OF = {
  name_required: 'name',
  name_too_long: 'name',
  email_invalid: 'email',
  message_length: 'message',
};

const currentLang = () => (dict[document.documentElement.lang] ? document.documentElement.lang : DEFAULT_LANG);
const text = (key) => dict[currentLang()][key] ?? key;

export function initContactForm(form) {
  if (!form) return;
  const button = form.querySelector('button[type="submit"]');
  const status = form.querySelector('#form-status');
  let token = null;
  // What is on screen, as dictionary keys, so a language switch can re-render it.
  let shown = { fields: {}, status: null };

  const render = () => {
    for (const box of form.querySelectorAll('[data-err-for]')) {
      const key = shown.fields[box.dataset.errFor];
      box.textContent = key ? text(key) : '';
      const input = form.elements[box.dataset.errFor];
      if (key) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
    status.textContent = shown.status ? text(shown.status) : '';
    status.classList.toggle('is-ok', shown.status === 'form.ok');
    if (button.getAttribute('aria-busy') === 'true') button.textContent = text('form.sending');
  };

  const show = (codes) => {
    shown = { fields: {}, status: null };
    for (const code of codes) {
      const field = FIELD_OF[code];
      if (field) shown.fields[field] ??= `form.err.${code}`;
      else shown.status = dict[currentLang()][`form.err.${code}`] ? `form.err.${code}` : 'form.err.server_error';
    }
    render();
    const first = Object.keys(shown.fields)[0];
    if (first) form.elements[first].focus();
  };

  const setBusy = (busy) => {
    button.disabled = busy;
    button.setAttribute('aria-busy', String(busy));
    button.textContent = text(busy ? 'form.sending' : 'form.send');
  };

  const getToken = async () => {
    if (token) return token;
    const res = await fetch('api/csrf.php', { credentials: 'same-origin', cache: 'no-store' });
    if (!res.ok) throw new Error(`csrf ${res.status}`);
    token = (await res.json()).token;
    return token;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    setBusy(true);
    try {
      const body = {
        name: form.elements.name.value,
        email: form.elements.email.value,
        message: form.elements.message.value,
        website: form.elements.website.value,
        lang: currentLang(),
        token: await getToken(),
      };
      const res = await fetch('api/contact.php', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({ ok: false, errors: ['server_error'] }));
      if (res.ok && data.ok) {
        form.reset();
        shown = { fields: {}, status: 'form.ok' };
        render();
      } else {
        if (res.status === 403) token = null; // fetch a fresh token on the next try
        show(Array.isArray(data.errors) && data.errors.length ? data.errors : ['server_error']);
      }
    } catch {
      show(['server_error']);
    } finally {
      setBusy(false);
    }
  });

  document.addEventListener('langchange', render);
}
