---
id: 2
date: 2026-12-05
tool: Claude Code (CLI, Windows)
model: Claude Opus 5.5 (claude-opus-5-5)
stage: implementation
---
## Prompt summary

The initial generation prompt. It asks for the first version of the site in `src/` and gives the agent its context: requirements, design, privacy rules, and the failing checker tests that must pass afterwards. It also fixes the scope of this step (structure, content and language switching; no particles and no form yet) and lists the only facts the agent may use, so it does not invent anything.

## Exact prompt

```
Сгенерируй первую версию моего сайта в src/ по требованиям и дизайну из репозитория.

Контекст (прочитай перед генерацией):
- docs/requirements.csv — FR-01…FR-12, NFR-01…NFR-08, US/AC
- docs/03_design.md — архитектура, файлы, переключение языка, решения D1–D4
- docs/02_content_privacy.md — что публично, что нельзя публиковать
- tests/markers.spec.js и tests/i18n-keys.spec.js — они сейчас падают, после генерации должны проходить

Что сделать в этом шаге (только каркас + контент, без частиц и без PHP-формы — это следующие итерации):
1. src/index.html — одна страница, 8 секций <section id="X" data-section="X"> (intro, education, subjects, activities, projects, plans, contact, privacy), header с навигацией и кнопками data-testid="lang-kk|lang-ru|lang-en", meta charset utf-8, viewport, title. Весь видимый текст с data-i18n ключами, по умолчанию русский текст прямо в HTML.
2. src/js/i18n.js — export LANGS = ['kk','ru','en'], DEFAULT_LANG = 'ru', dict = {kk, ru, en} с одинаковыми плоскими ключами.
3. src/js/app.js — export applyLang(lang) и resolveInitialLang(search, stored, navLang): меняет <html lang>, текст [data-i18n], атрибуты [data-i18n-attr="attr:key;..."], title и meta description, aria-pressed, localStorage, событие 'langchange'.
4. src/css/style.css — стиль «терминал»: тёмный фон, моноширинные «команды» ($ whoami, $ cat education, $ ls activities...) как подписи секций, крупный sans-serif для главных фраз, один зелёный акцент, CSS-переменные, mobile-first, без горизонтальной прокрутки на 375 px. Только системные шрифты, никаких CDN.

Контент — только эти факты, ничего не выдумывай:
- Я Омар, студент 3 курса КБТУ, Школа информационных технологий и инженерии, специальность «Информационные технологии»; сам подбираю элективы по cyber security.
- Bilim Innovation Lyceum, Атырау: 10–11 классы министр медиа, в 11 классе капитан волейбольной команды.
- Сейчас: вице-президент óte entertainment, co-founder Jas Art Comedy (организации в университете).
- Увлечения: видеосъёмка, монтаж, кинематография, 3D в Blender, vibe coding и LLM. Спорт: волейбол, футбол, шахматы.
- Пройденные курсы: Cyber Security Fundamentals, Algorithms and Data Structures, Applied Cryptography, Networks and Security — по одной нейтральной фразе описания (я потом сверю с реальными курсами).
- Планы: cyber security, направление pentest.
- Проекты: пока заглушка «список скоро появится» на трёх языках (я пришлю проекты позже).
- Контакты: Telegram @Urazakov_Omar (https://t.me/Urazakov_Omar), GitHub xlebur (https://github.com/xlebur). Почту не показывать. В секции contact пока только ссылки, форма будет в итерации 2.
- Privacy: что сайт показывает и собирает, где хранятся сообщения формы, кто их видит, как попросить удаление.
- Фамилию и фото пока не ставь.

Казахский текст пиши естественно, с правильными буквами (ә, ғ, қ, ң, ө, ұ, ү, һ, і) — я его вычитаю. После генерации запусти тесты.
```

## Complete response

Tool actions:
- read `docs/requirements.csv`, `docs/03_design.md`, `docs/02_content_privacy.md` and the two test files;
- wrote `src/index.html`, `src/js/i18n.js`, `src/js/app.js`, `src/css/style.css`;
- ran `npx playwright test tests/markers.spec.js tests/i18n-keys.spec.js` → 30 passed;
- committed `f31ade7`;
- took the screenshots in `docs/evidence/`.

Visible answer, verbatim:

Первая версия сайта сгенерирована и закоммичена (`f31ade7`).

**Результат тестов:** маркеры проверяющего скрипта и словарь — **30 из 30** в Chromium, Firefox и WebKit. До генерации те же тесты падали: 8 упавших.

**Что сгенерировано:**
- `src/index.html` — одна страница с 8 секциями `data-section`. В шапке навигация и кнопки `lang-kk / lang-ru / lang-en`, есть skip-link. Русский текст по умолчанию прямо в HTML. Терминальные «команды» (`$ whoami`, `$ cat education.txt`…) скрыты от скринридеров, потому что они декоративные.
- `src/js/i18n.js` — около 60 ключей, одинаковых в kk/ru/en. Названия курсов оставлены как в КБТУ, по-английски, описания переведены.
- `src/js/app.js` — `applyLang()` и `resolveInitialLang()`. Язык берётся из `?lang`, сохранённого выбора или языка браузера, иначе `ru`.
- `src/css/style.css` — тёмный «терминал», зелёный акцент, только системные шрифты, mobile-first.

**Чего пока нет (это следующие задачи плана):** мобильное меню, сохранение места прокрутки при смене языка, 404, `.htaccess`, частицы, форма, проекты.

**Что сверить тебе потом (задача 10):** описания четырёх курсов и казахский текст. Например, Applied Cryptography описан как «шифрование, хеширование, цифровые подписи и протоколы». Если в реальном курсе было иначе, поправим.

Записываю этот обмен как `ai/exchange-02.md` и иду к задаче 5.

## Output used

All four generated files were committed unchanged as the first usable output: commit `f31ade7ba43c6786f611ec4f1f79f0ec79e3601d`, see [`docs/evidence/first-output.md`](../docs/evidence/first-output.md).

## Problems found

- In the headless test browser the site opened in **English**, not Russian. This is correct behaviour (the browser reports `en-US`, and the browser language is used before the default), but it means a visitor with an English browser does not see the Russian default. Accepted, as decided in the design.
- On a 375 px screen the navigation wraps onto two lines and pushes the content down. This is planned to be fixed with a mobile menu in Task 5.
- The course descriptions were written by the AI from the course titles alone. They still need to be checked against the real courses.

## Changes made

None to the generated output in this exchange. The issues above are scheduled in Tasks 5 and 10 of the plan.

## Verification sources

- Automated tests: `tests/markers.spec.js` (course checker rules from the Submission Guide) and `tests/i18n-keys.spec.js`. 30/30 passed in Chromium, Firefox and WebKit on commit `f31ade7`.
- Visual check: `docs/evidence/first-output-desktop.png`, `docs/evidence/first-output-mobile.png`.
