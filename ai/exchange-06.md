---
id: 6
date: 2026-12-06
tool: Claude Code (CLI, Windows)
model: Claude Opus 5.5 (claude-opus-5-5)
stage: review
---
## Prompt summary

I asked the agent to put some of my projects from my computer on GitHub so the site could link to real code. Before
publishing anything the agent reviewed the code of the two projects I picked (a file hub and a Telegram ticket bot)
for secrets and personal data, and prepared clean public copies.

## Exact prompt

My messages, verbatim (original language, typos kept):

1.
```
там в заданий просят проекты которые есть в гитхаб может ты загрузишь пару проектов на комрьютере
```
2. My answers to the agent's two questions ("which projects to link?" and "the chess/piano trainer and the learning
   platform were not found — what to do?"):
```
Файловый хаб (homehub), Был проект который позволяет играть игры на компьютере через телефон
потом был бот для организаций
```
```
Убрать с сайта
```
3. After the agent prepared the repositories:
```
https://github.com/xlebur/homehub.git
https://github.com/xlebur/ticket-bot.git
```

## Complete response

Tool actions (review):
- read the assignment PDF: "Projects or evidence of skills, with links only when safe to publish";
- listed my local projects and my public GitHub repositories;
- **homehub.py:** no hard-coded tokens or personal paths; tokens come from `HOMEHUB_TOKEN` and are compared with
  `secrets.compare_digest`; `resolve()` resolves `..` and symlinks and refuses paths outside a share; the server binds
  to the Tailscale address but falls back to `0.0.0.0` when Tailscale is missing (the README was corrected to say so);
  the access log `.homehub_log.jsonl` is excluded;
- **ticket_bot:** the folder held an SSH private key, `.env` with the bot token, `tickets.db` with buyers' data, a
  `tar.gz` that bundles `.env` and the database, and `HANDOFF.md` with the server IP — all excluded. The code itself
  contained real buyers' full names, IIN numbers, student IDs, phone numbers and Telegram handles in the help text,
  docstrings and tests, and the two real Google Form IDs. In the public copy the personal data was replaced with
  fictional values of the same format, the form IDs were moved to `.env` (`FORM_OURS`, `FORM_OTHER`), and
  `forms.py` now calls `load_dotenv()` itself because `bot.py` imports it before loading `.env`; both test files pass;
- **unibot** (another bot) was not published: its bot token is hard-coded and it asks students for their KBTU password;
- the project for playing PC games from a phone was not found on the computer;
- each repository got a fresh history with one commit, a README and a `.gitignore`; a final scan for tokens, keys,
  form IDs, the server IP and the replaced names found nothing; after I created the repositories the agent pushed
  them and checked that both are public (HTTP 200);
- the site: two project cards with "Code on GitHub" links, the trainer and the learning platform removed; test first,
  full suite 236 passed; commit `6aef16b`.

Visible answer after the review, verbatim (the part about the repositories):

**Ссылки на GitHub пока ведут в пустоту:** репозиториев `homehub` и `ticket-bot` ещё нет. Я подготовил их локально в
`C:\Users\Sauka\projects\public\`:
- **homehub:** код, README, список зависимостей, `.gitignore`. Журнал входов в репозиторий не попадёт.
- **ticket-bot:** только код, тесты и скрипты установки. SSH-ключа, `.env`, базы с анкетами, архива и HANDOFF.md с IP
  сервера там нет.
  - Реальные ФИО, ИИН, Student ID, телефоны и ники из тестов и примеров заменены на вымышленные, тесты на них проходят.
  - ID Google-форм óte вынесены в `.env`, иначе их мог бы засыпать мусором кто угодно.
  - Если будешь брать этот вариант в рабочего бота, добавь в его `.env` строки `FORM_OURS` и `FORM_OTHER` с текущими
    ID форм.

Чтобы опубликовать:
1. Создай на github.com/new два пустых **публичных** репозитория `homehub` и `ticket-bot`, без README.
2. Напиши «создал» — я отправлю туда код и загружу обновлённый сайт на GitHub.

**Ещё два момента:**
- **Проект для игр через телефон не нашёл.** Если подскажешь папку, добавлю его так же.
- **В `unibot` токен бота записан прямо в коде.** Этот бот я не публикую, но токен лучше сменить через @BotFather,
  если файл куда-то уходил.

## Output used

https://github.com/xlebur/homehub and https://github.com/xlebur/ticket-bot (one commit each), the project cards on the
site (commit `6aef16b`). The review decisions are listed in `docs/05_ai_review.md`.

## Problems found

See `docs/05_ai_review.md`, findings R-01 to R-08.

## Changes made

The public copies differ from my working folders only by the removed files, the fictional test data, the form IDs in
`.env` and the extra `load_dotenv()` call.

## Verification sources

`python test_parsing.py` → "all OK", `python test_db.py` → "forms OK" on the public copy; `git grep` scan for secrets
returned nothing; GitHub API answered 200 for both repositories.
