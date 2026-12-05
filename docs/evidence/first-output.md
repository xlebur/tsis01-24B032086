# First usable output

- **Prompt:** [`initial-prompt.md`](initial-prompt.md), sent by Omar on 2026-12-05.
- **Tool / model:** Claude Code, Claude Opus 5.5.
- **Commit with the first usable output:** `f31ade7ba43c6786f611ec4f1f79f0ec79e3601d` ("feat: first generated version of the site").
  - It was the first generation; no manual edits were made before this commit.
  - To view the exact files: `git show f31ade7 --stat`, or browse https://github.com/xlebur/tsis01-24B032086/tree/f31ade7ba43c6786f611ec4f1f79f0ec79e3601d/src
- **Files generated:** `src/index.html`, `src/css/style.css`, `src/js/i18n.js`, `src/js/app.js`.
- **Test result on that commit:** `npx playwright test tests/markers.spec.js tests/i18n-keys.spec.js` → **30 passed** (10 tests × Chromium, Firefox, WebKit). The same tests had failed before generation: 8 failed, 2 passed in Chromium.

## Why it counts as "usable"

- It passes every course-checker marker test:
  - language buttons;
  - `<html lang>` switching;
  - all eight `data-section` blocks;
  - charset, viewport and title;
  - `alt` on images;
  - no `http://` links.
- It also passes the dictionary-consistency tests (identical keys in kk/ru/en, Kazakh letters present).

## Known gaps at this point (planned for the next tasks)

- No mobile menu yet: on narrow screens the links wrap onto two lines.
- Scroll position is not preserved when the language changes.
- No 404 page and no `.htaccess`.
- No particle cloud.
- No contact form.
- Projects are a placeholder.
- Kazakh and Russian texts are not yet proofread by Omar.

## Screenshots

The screenshots below show the English version. Headless Chromium reports `en-US`, so `resolveInitialLang` picked English, which is the intended behaviour.

- Desktop 1280 px (full page): [`first-output-desktop.png`](first-output-desktop.png)
- Mobile 375 px (first screen): [`first-output-mobile.png`](first-output-mobile.png)
