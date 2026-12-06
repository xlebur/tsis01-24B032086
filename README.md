# TSIS #01 personal website

## Student

- Omar Urazakov, student ID 24B032086, group Thu, 14 - 17
- KBTU, School of Information Technology and Engineering, Information Technology, 3rd year

## Links

- Website: https://omar-urazakov.site.je
- Repository: https://github.com/xlebur/tsis01-24B032086 (release tag `v1.0`)
- Vibe-coding platform: Claude Code (Anthropic). It has no cloud project page, so the repository is the project
  link.
- Projects shown on the site: https://github.com/xlebur/homehub, https://github.com/xlebur/ticket-bot

## Scope

A one-page personal website in Kazakh, Russian and English: introduction with photo, education, completed courses,
activities and achievements, software projects with public code and 3D work from Blender, future plans, a contact
form and a privacy statement. A WebGL particle cloud changes shape per section (lock → open lock → ball → camera →
knight → lock) and becomes a still shape for visitors who ask for reduced motion or have no WebGL.

Out of scope: accounts and logins, a CMS, analytics, any third-party scripts or fonts.

Static HTML, CSS and JavaScript modules; PHP 8 + MySQL only for the contact form; three.js bundled locally;
Inter font self-hosted. Requirements, design, tests and the review are in `docs/`.

## How to run

Requirements: PHP 8 with `pdo_sqlite` (for the local form), Node.js 20+, Python 3 (document checks).

```bash
npm install
npx playwright install            # browsers for the tests
npm run serve                     # http://127.0.0.1:8080, contact form needs src/api/config.php
npm test                          # Playwright: Chromium, Firefox, WebKit (creates a test config with SQLite)
php tests/php/validate_test.php   # server-side validation unit tests
npm run docs:check -- --tests --review --ai --reflection
npm run test:live                 # the same browser tests against the deployed site
```

Deploying: zip the files tracked under `src/` without `api/config.php`, upload to InfinityFree `htdocs`, run
`api/schema.sql` in phpMyAdmin, then create `htdocs/api/config.php` from `api/config.example.php` on the server only.
Details in [`docs/06_deployment.md`](docs/06_deployment.md).

## Repository map

| Path | What it is |
|---|---|
| `src/` | the website exactly as uploaded to `htdocs` |
| `src/js/` | `app.js` (language, navigation), `i18n.js` (kk/ru/en texts), `particles.js` + `shapes.js` (WebGL cloud), `videos.js`, `contact-form.js` |
| `src/api/` | `contact.php` endpoint, `lib.php` validation, `csrf.php`, `schema.sql`, `config.example.php` |
| `src/media/`, `src/fonts/`, `src/vendor/` | photo, 3D renders and videos; Inter font; bundled three.js |
| `tests/` | Playwright specs, PHP unit tests, `check_docs.py`, test router for the PHP server |
| `docs/` | requirements, privacy, design, testing, AI review, deployment, reflection, checkpoints, diagrams, evidence |
| `ai/` | the six AI exchanges with exact prompts and responses |
| `submission/` | report, source links, AI evidence, demo notes, presentation |
| `tools/` | three.js bundle entry (`npm run build:vendor`); `build_submission.py` + `print_pdf.mjs` build the two PDFs from `docs/` and `ai/`; `build_presentation.py` builds the slides |

> This repository is public. Never commit passwords, tokens, test logins or private data.
> Every hosting platform and public URL used in this project must work over HTTPS.

> In submission.json, `group` must be exactly one of: `Tue, 13 - 16`, `Tue, 16 - 19`, `Thu, 14 - 17`.
