# Agent instructions

## Scope

You work on Omar Urazakov's personal website (TSIS #01). The site lives in `src/` and is uploaded as-is to
InfinityFree `htdocs`. Content comes only from Omar: never invent facts, roles, projects, grades or achievements.
Anything shown on the site must be listed in `docs/02_content_privacy.md` (and reused assets in `LICENSES.md`).

## Commands

```bash
npm run serve                                         # local site on http://127.0.0.1:8080
npm test                                              # Playwright in Chromium, Firefox, WebKit
php tests/php/validate_test.php                       # PHP validation unit tests
npm run docs:check -- --tests --review --ai --reflection
npm run test:live                                     # tests against https://omar-urazakov.site.je
npm run build:vendor                                  # rebuild src/vendor/three.module.min.js
```

On Windows with Scoop PHP, set `PHP_INI_SCAN_DIR` to the PHP `cli` and `cli/conf.d` folders first.

## Conventions

- Test first: write or change a test, watch it fail, then change the code. Run the whole suite before committing.
- Every visible text has a `data-i18n` key with the same key in `kk`, `ru` and `en` (`src/js/i18n.js`).
- Keep the checker markers: `data-testid="lang-kk|lang-ru|lang-en"`, `data-testid="menu"`, `data-section` on the
  eight sections, `<html lang>` follows the language.
- No third-party requests: fonts, scripts and media are self-hosted; the CSP is `default-src 'self'`.
- Respect `prefers-reduced-motion`: no autoplay and a still particle shape.
- Media: strip metadata (`ffmpeg -map_metadata -1`), keep each file under 3 MB, attach video sources lazily.
- Keep each file's existing line endings.
- Commit messages: `feat:`, `fix:`, `test:`, `docs:` with a short description; no AI attribution trailers.

## Acceptance criteria

The acceptance criteria are AC-01 … AC-13 in [`docs/requirements.csv`](docs/requirements.csv); each one is mapped
to a test in [`docs/tests.csv`](docs/tests.csv). A change is done when `npm test`, the PHP tests and the document
checks pass, and the deployed site still passes `npm run test:live`.

- Public repository: no secrets or private data.
- All hosting platforms, URLs and assets use HTTPS.
