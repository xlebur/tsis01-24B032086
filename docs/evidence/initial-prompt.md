# Initial generation prompt

This is the exact prompt Omar sent (2026-12-05, pasted as one message; text identical to the draft below) to Claude Code (Claude Opus 5.5) to generate the first version of the website. Before sending it, the requirements, the design and the failing checker tests were already committed:
- requirements and design: `9eee006`;
- checker tests: `tests/markers.spec.js`, `tests/i18n-keys.spec.js`.

The first usable output is recorded in [`first-output.md`](first-output.md).

---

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
