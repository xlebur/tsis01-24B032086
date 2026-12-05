# Design

Written on 2026-12-05, before the first code generation. The visual direction was chosen by Omar from three browser mockups during planning (see [`ai/exchange-01.md`](../ai/exchange-01.md)):
- **A** — "editing timeline";
- **B** — "technical drawing";
- **C** — "hacker terminal".

He chose **C, terminal**, and added a scroll-driven 3D particle animation. After seeing the first full version (2026-12-05) he rejected the terminal look as hard to read and the particles as looking cheap, and left the new style to the developer's taste (see D5).

## Sitemap and wireframes

- Sitemap: [`diagrams/sitemap.mmd`](diagrams/sitemap.mmd) (rendered: `sitemap.png`).
- Desktop wireframe (1280 px): [`diagrams/wireframe-desktop.svg`](diagrams/wireframe-desktop.svg).
- Mobile wireframe (375 px): [`diagrams/wireframe-mobile.svg`](diagrams/wireframe-mobile.svg).

The site is **one page** with eight anchored sections in this order:

1. `intro`
2. `education`
3. `subjects`
4. `activities`
5. `projects`
6. `plans`
7. `contact`
8. `privacy`

There is also a separate `404.html` page. The contact form talks to two PHP endpoints under `api/`.

![Sitemap](diagrams/sitemap.png)

## UML diagrams

| Diagram | Kind | Source |
|---|---|---|
| Language switching | Sequence | [`diagrams/sequence-language-switch.mmd`](diagrams/sequence-language-switch.mmd) |
| Sending the contact form | Sequence | [`diagrams/sequence-contact-form.mmd`](diagrams/sequence-contact-form.mmd) |
| Components (browser, host, database) | Component (flowchart notation) | [`diagrams/components.mmd`](diagrams/components.mmd) |

All sources are editable Mermaid. PNG renders sit next to them and are generated with `@mermaid-js/mermaid-cli`.

![Components](diagrams/components.png)

## Architecture and page structure

**Static front end + small PHP back end, no build step.** The files in `src/` are exactly the files uploaded to `htdocs`.

| File | Responsibility |
|---|---|
| `index.html` | Semantic markup: `header` / `nav` / `main` / eight `section` elements / `footer`. Every section is `<section id="X" data-section="X">`. Every piece of visible text has a `data-i18n` key. The default Russian text is written directly in the HTML so the page is readable without JavaScript. |
| `css/style.css` | All styling. Colours, spacing and fonts are CSS custom properties. Mobile-first with breakpoints at 768 px and 1024 px. |
| `js/i18n.js` | The dictionary `dict = {kk, ru, en}` with flat keys (`nav.education`, `form.err.email_invalid`, `meta.title`, …), plus `LANGS` and `DEFAULT_LANG = 'ru'`. |
| `js/app.js` | `applyLang()`, `resolveInitialLang()`, mobile menu, contact form (fetch + localized errors), lazy loading of the particles. |
| `js/particles.js`, `js/shapes.js` | The Three.js particle cloud and the procedural point sampling of the five shapes. |
| `vendor/three.module.min.js` | Three.js, served from our own domain. |
| `api/csrf.php`, `api/contact.php`, `api/lib.php` | CSRF token, form endpoint, shared validation / DB / JSON helpers. |
| `api/config.php` | Database credentials. **Only on the server, never in git.** `config.example.php` is the committed template. |
| `.htaccess` | HTTPS redirect, `ErrorDocument 404`, security headers. |

**Visual language (since 2026-12-05, replacing the first "terminal" style):**
- calm dark background with two faint colour glows; no monospace text anywhere;
- one readable typeface, Inter (self-hosted, covers every Kazakh letter), large tight headlines, 17 px body text with 1.65 line height;
- a blue → violet accent, small section numbers (01, 02 …) above the headings;
- the particle cloud on the right, one shape per section.

What makes the site personal is the particle cloud that turns into Omar's own symbols (security, sport, video, chess), his own photo, his own 3D work and his own content.

## Navigation

- **Header (always visible):** name/logo linking to `#intro`, anchor links to the eight sections, and three language buttons (`data-testid="lang-kk" / "lang-ru" / "lang-en"`). The active language button has `aria-pressed="true"`.
- **Below 768 px:** the section links collapse behind a menu button (`data-testid="menu"`, `aria-expanded`, `aria-controls="nav"`). The language buttons stay visible, so the visitor can always switch language without opening the menu.
- **A "Skip to content" link** is the first focusable element. Focus styles are always visible (`:focus-visible`).
- **Unknown URLs** show `404.html`, which has the same header, the same language buttons and a link back home. The visitor never gets lost.

## Language switching

See the sequence diagram `sequence-language-switch.mmd`.

1. **On load**, the language is resolved in this order: `?lang=` URL parameter → `localStorage['lang']` → browser language (if kk, ru or en) → `ru`. Invalid values are ignored.
2. **`applyLang(lang)`:**
   - sets `<html lang>`, `<title>` and the meta description;
   - replaces the text of every `[data-i18n]` element;
   - replaces attributes listed in `[data-i18n-attr]` (for example `aria-label`, `alt`, `placeholder`);
   - updates `aria-pressed` on the buttons;
   - stores the choice in `localStorage`;
   - fires a `langchange` event.
3. **No reload.** The scroll position is saved before and restored after the switch, so the visitor stays in the same place.
4. **Other components follow the language.** The contact form listens for `langchange` and re-renders any visible error or status message in the new language.
5. **All three dictionaries must have identical keys.** An automated test checks this, because a missing key would leave text from the previous language on screen.

## Storage

| Data | Where | Why |
|---|---|---|
| Chosen language | Browser `localStorage` (`lang`) | No server or cookie needed. Survives reloads. |
| Contact form messages | MySQL database on InfinityFree, table `messages(id, name, email, message, lang, created_at)` | PHP `mail()` is disabled on the free host. Messages stay private and Omar reads them in phpMyAdmin. |
| CSRF token, last-submit time | PHP session (cookie `Secure; HttpOnly; SameSite=Strict`) | Needed for CSRF protection and rate limiting. |
| Database credentials | `api/config.php` on the server only | Keeps secrets out of the public repository. |

For local development and automated tests the same PHP code runs against SQLite: the DSN comes from `config.php`.

## Design decisions and trade-offs

### D1. One long page instead of several pages
- **Decision:** all eight sections are on `index.html`, reached by anchor links.
- **Why:** the particle cloud must travel continuously through the whole site and change shape by section, which only works on a single scrolling page. Language switching also stays in one place. The checking script allows all sections on one page.
- **Trade-off:** the first load carries all content at once, and deep links are anchors (`/#subjects`) rather than separate URLs with their own titles. Accepted, because the total content is small.

### D2. Particle shapes generated in code instead of Blender models
- **Decision:** the lock, camera, volleyball and chess knight are built in `shapes.js` from simple geometry (box, torus, cylinder, sphere, extruded hand-drawn knight outline) and sampled into points.
- **Why:** no model files to create, export or license under a 30-hour deadline, and a tiny download.
- **Trade-off:** the shapes are simpler than real models and do not show Omar's own Blender work. They can later be replaced with GLB models from his Blender projects, and the site could then say so honestly.

### D3. Contact form stored in a database instead of `mailto:` or e-mail
- **Decision:** a PHP endpoint validates the message and stores it in MySQL.
- **Why:**
  - the free host blocks `mail()`;
  - a `mailto:` link would expose a personal email address (privacy);
  - a real form lets us show server-side validation, CSRF protection and translated validation messages.
- **Trade-off:** more code and more ways to fail (sessions, database), and Omar has to check phpMyAdmin for new messages because there are no notifications. Mitigation: the form is isolated, so if it broke, the rest of the site would still work.

### D4. Three.js served from our own domain instead of a CDN
- **Decision:** `vendor/three.module.min.js` is built from the official npm package (three 0.187.0) by `npm run build:vendor`.
  - Three.js 0.187 ships no minified single file: `three.module.js` imports `three.core.js`, 2.1 MB together.
  - esbuild bundles only the classes the particle cloud uses (`tools/three-vendor.js`) into one minified file of 553 KB (143 KB gzipped).
- **Why:**
  - no third-party requests, so the privacy statement stays true;
  - a strict Content-Security-Policy (`script-src 'self'`);
  - no failure if a CDN is blocked.
- **Trade-off:** about 0.55 MB more to upload, and no shared cache across sites. To protect first render, it is loaded lazily after the page `load` event.

### D5. One particle shape per section, with the morph only at section borders
- **Decision:** each section carries `data-particle` (intro lock → education/subjects open lock → activities volleyball → projects camera → plans knight → contact/privacy lock). The shape is fully formed while its section is read; the change runs only over 42% of a screen height around the border between two sections, and every section is at least 80% of a screen tall on wide screens.
- **Why:** Omar found the first version changed shapes too fast (three shapes inside the activities section). One shape per section also fits the content better: the camera now sits next to his renders and videos, the knight next to his plans.
- **Trade-off:** more scrolling on desktop. The morph itself now looks richer (particles leave in a staggered wave, swing out and settle, colours run blue → violet, a few sparkle), which costs a per-frame loop over the points only while a morph is running.

### D6. Inter served from our own domain instead of system fonts or Google Fonts
- **Decision:** three WebP-sized WOFF2 files of Inter (latin, cyrillic, cyrillic-ext; ~93 KB together), split by `unicode-range`, so a page downloads only the scripts it shows.
- **Why:** the system font stack and the monospace labels read poorly on Windows; Google Fonts would send every visitor's IP address to a third party and break the strict CSP.
- **Trade-off:** ~93 KB more on first load (the two most used files are preloaded); `font-display: swap` shows text at once in the fallback font.

## Reused components

| Component | Use | Licence |
|---|---|---|
| Three.js | WebGL rendering of the particle cloud | MIT |
| Inter 4 (via `@fontsource-variable/inter` 5.3) | Site typeface | OFL-1.1 |
| Mermaid / mermaid-cli | Documentation diagrams only (not on the site) | MIT |
| Playwright, axe-core | Automated tests only (not on the site) | Apache-2.0 / MPL-2.0 |

Full source, owner and licence details are in [`../LICENSES.md`](../LICENSES.md).
