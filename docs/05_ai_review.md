# AI workflow and agentic review

## Context given to the agent

The agent was Claude Code (Claude Opus 5.5) working in this repository on Windows. It worked from:

- the assignment PDFs and the course template, read at the start ([`ai/exchange-01.md`](../ai/exchange-01.md));
- the design and the 12-task implementation plan written in that session (kept outside the repository), and a
  progress ledger in the git-ignored `.superpowers/` folder where every deviation from the plan is recorded as a ruling;
- [`docs/requirements.csv`](requirements.csv), [`docs/03_design.md`](03_design.md) and
  [`docs/02_content_privacy.md`](02_content_privacy.md): what to build, how, and what must never be published;
- the failing tests in `tests/` for each step (test first, then code), and `tests/check_docs.py` for the documents;
- [`AGENTS.md`](../AGENTS.md): no secrets in the public repository, HTTPS everywhere;
- facts about me only from my own messages; the agent was told not to invent content.

The agent reviewed its own work along the way and, before I published two more repositories, reviewed their code
for secrets and personal data ([`ai/exchange-06.md`](../ai/exchange-06.md)). The table lists every finding and what
was decided.

## Review findings

| ID | Suggestion | Decision | Reason | Evidence (commit, file, test) |
| --- | --- | --- | --- | --- |
| R-01 | The ticket bot's help text, docstrings and tests contain real buyers' names, IIN numbers, student IDs, phones and Telegram handles; replace them with fictional values of the same format before publishing | accepted | real people's identity numbers must not become public | github.com/xlebur/ticket-bot first commit; `test_parsing.py`, `test_db.py` pass |
| R-02 | Move the two real Google Form IDs out of `forms.py` into `.env` | accepted | anyone could fill the organisation's live forms with spam | `forms.py`, `.env.example` (`FORM_OURS`, `FORM_OTHER`) in xlebur/ticket-bot |
| R-03 | Read the form IDs with `os.environ.get` at import time | corrected | `bot.py` imports `forms` before it calls `load_dotenv()`, so the bot would have silently used the placeholder IDs; `forms.py` now calls `load_dotenv()` itself | `forms.py` in xlebur/ticket-bot; `test_db.py` → "forms OK" |
| R-04 | Do not publish `unibot`; change its bot token | accepted | the token is hard-coded and the bot asks students for their KBTU password | not published; noted in `ai/exchange-06.md` |
| R-05 | A bot that drops its cookie gets a fresh session and bypasses the 60 s rate limit; add a site-wide cap | accepted | protects the database and the free hosting limits | commit `54968e0`, `src/api/contact.php`, `lib.php`; `form.spec.js` "global cap: 20 messages in the last 10 minutes → 429" |
| R-06 | Link three existing public repositories as well (TypeRacer `web-dev-project`, Mini Auction System, Applied Cryptography) | rejected | when asked, I chose to show only the file hub and the ticket bot | site has two project cards, commit `6aef16b`; `content.spec.js` expects 2 projects |
| R-07 | The homehub README said the server listens only on the Tailscale address | corrected | the code falls back to `0.0.0.0` when Tailscale is not found; the README now says so | README in xlebur/homehub; `homehub.py` `main()` |
| R-08 | "Particles do not move" — change the particle code | rejected | the cause was Windows "Animation effects" off (`prefers-reduced-motion`); the static shape is the intended accessible behaviour | `particles.spec.js` "AC-09 reduced motion"; `docs/tests.csv` T17; `ai/exchange-04.md` |
