# Testing, security and quality

## Automated checks

| Check | Command | Result (2026-12-06) |
|---|---|---|
| PHP validation unit tests | `php tests/php/validate_test.php` | all passed |
| Document checks (requirements, tests, review, reflection) | `python -I tests/check_docs.py --tests --review --ai --reflection` | OK |
| End-to-end, local (PHP built-in server, SQLite) | `npx playwright test` (Chromium, Firefox, WebKit) | 236 passed, 4 skipped |
| End-to-end, live site | `npm run test:live` (Chromium against https://omar-urazakov.site.je) | 68 passed, 12 skipped |
| Accessibility | axe-core inside the Playwright suite, kk/ru/en | no serious or critical violations |

The four local skips are by design: "page works without WebGL" in Firefox and WebKit (the launch flags that turn
WebGL off exist only in Chromium), the AC-11 Tab path in WebKit (Safari does not Tab to links by default; checked in
Chromium and Firefox), and "videos play in view" in WebKit (Playwright's WebKit build for Windows has no working video
backend). The twelve live skips are the form tests that write rows: on the live site the form is checked by hand so
that no test data is stored there.

Every acceptance criterion is mapped to a test in [`tests.csv`](tests.csv) (T-01–T-13). AC-03, AC-10, AC-12 and AC-13
were checked with a Playwright script against the live site in all three languages.

## Manual user testing

| When | Who | What | Result |
|---|---|---|---|
| 2026-12-05 | Omar | Read the first version as a visitor | FAIL: terminal look, monospace text hard to read, cheap-looking and too fast particles → redesigned (T-15) |
| 2026-12-06 | Omar | Re-read the redesigned version | PASS: kept the design, asked only for content additions (T-16) |
| 2026-12-06 | Omar | Particles in Chrome on his PC | Did not move; cause: Windows "Animation effects" off → `prefers-reduced-motion`, intended static shape (T-17) |
| 2026-12-06 | Omar | Live site on his phone: HTTPS padlock, KK/RU/EN, menu, video, contact form | PASS, all five (T-18) |
| 2026-12-06 | a friend (did not build the site) | Same five points on a phone, live site | PASS, all five; no problems or comments reported (T-19) |
| — | — | Video playback in Safari on a real device | Not done |

## Defects and corrections

| Defect | Found by | Fix |
|---|---|---|
| Terminal theme and monospace font unreadable | Omar (manual) | Self-hosted Inter, calm dark palette, no terminal decorations; `design.spec.js` |
| Headline split a word ("кибербезопасно/сть") | screenshot review | headings use `overflow-wrap: normal`, smaller clamp; test at 1440/1024/390 px in all languages |
| Particle shapes changed too fast | Omar (manual) | one shape per section, morph only within 0.42 of a screen around section borders; `particles.spec.js` |
| A bot could flood the form by dropping its cookie | AI review | site-wide cap: 20 messages per 10 minutes → 429; `form.spec.js` |
| WebKit never fired `load` with `<video><source>` | automated tests | sources attached lazily from `data-src` near the viewport (also saves data) |
| Morph-zone test timed out in WebKit | automated tests | walk runs inside one `page.evaluate` in 20 px steps |
| Bot repository contained real buyer data in tests and real Google Form IDs | review before publishing | public copy uses fictional data, form IDs moved to `.env`, fresh history |

## HTTPS, input validation, secrets, authentication, failure handling, backup

- **HTTPS:** the site is served over HTTPS (InfinityFree certificate); every asset and link is `https://` or relative
  (`markers.spec.js`). HSTS cannot be set on the free plan (see `06_deployment.md`).
- **Headers on the live site:** `Content-Security-Policy` (`default-src 'self'`), `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy`.
- **Input validation:** server-side length and format checks in `api/lib.php` (unit-tested), localized client-side
  messages, HTML stored as plain text, JSON responses only.
- **Abuse protection:** CSRF token, honeypot field, 60-second per-session limit, site-wide cap of 20 messages per
  10 minutes, prepared statements only.
- **Secrets:** `api/config.php` exists only on the server and is git-ignored; direct requests to `config.php`,
  `lib.php` and `schema.sql` return 403 on the live site (T-14). No password or token was ever committed.
- **Authentication:** the site has no login; messages are read only by Omar in phpMyAdmin behind the InfinityFree
  account.
- **Failure handling:** without WebGL or if three.js fails to load, the page works without particles; database errors
  return a generic message and are not shown to visitors.
- **Backup:** the full source is on GitHub (`xlebur/tsis01-24B032086`); the database holds only contact messages.
