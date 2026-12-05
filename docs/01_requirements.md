# Requirements baseline

Written on 2026-12-05, before any website code was generated. The full list of functional requirements (FR), non-functional requirements (NFR), user stories (US) and acceptance criteria (AC) is in [`requirements.csv`](requirements.csv). This file explains the context and the plan.

## Target audience

1. **The course teacher and the automated checking script.** They are the primary audience for this release. They check the content, the markers (`data-testid`, `data-section`), the three languages, the responsive layout and the engineering evidence.
2. **Future employers and internship recruiters in cyber security.** They are the secondary audience. They want a quick, trustworthy picture of who Omar is, what he has studied and what he can do.
3. **Fellow students and members of the organisations Omar is part of** (óte entertainment, Jas Art Comedy). They want to see what he does and how to reach him.

The site's message is the one Omar asked for: **a versatile person who cares a lot about details**. The site should *show* this rather than claim it:
- *Versatility* shows through the clearly separated sections for each side of his life and through a particle cloud that changes shape from section to section.
- *Attention to detail* shows through how the site behaves: correct Kazakh letters, language switching that keeps your place, keyboard access, no broken links and traceable tests.

## User goals

| Visitor | Goal | Covered by |
|---|---|---|
| Any visitor | Read everything in Kazakh, Russian or English | FR-01, FR-12, US-01 |
| Teacher / recruiter | Understand education and completed subjects | FR-03, FR-04, US-02 |
| Mobile visitor | Navigate comfortably on a phone | FR-10, NFR-01, US-03 |
| Anyone who wants to reach Omar | Send a message without seeing private contact data | FR-08, US-04 |
| Any visitor | Get a sense of Omar's different sides | FR-02, FR-05, FR-11, US-05 |
| Privacy-conscious visitor | Know what happens to their data | FR-09, US-06 |
| Keyboard / assistive-technology user | Use the whole site without a mouse | NFR-03, US-07 |
| Recruiter | See projects and plans | FR-06, FR-07, US-08 |

## Scope

In scope for release `v1.0`:
- **One page** (`index.html`) with eight sections: `intro`, `education`, `subjects`, `activities`, `projects`, `plans`, `contact`, `privacy`, plus a `404.html` page.
- **Three complete languages** (kk, ru, en), switched on the client side.
- **A calm dark visual style** with a readable typeface and a scroll-driven particle cloud (the first "terminal" style was dropped at Omar's request on 2026-12-05).
- **A contact form:** PHP endpoint with storage in the host's MySQL database.
- **Deployment** to InfinityFree at https://omar-urazakov.site.je.
- **The full set of engineering documents** required by the course.

## Constraints

- **Deadline:** 2026-12-06 23:59 (UTC+5). About 30 hours from the start of work.
- **Hosting:** InfinityFree free plan (PHP and MySQL available; PHP `mail()` disabled; anti-bot JavaScript check in front of the site). Nothing may be bought.
- **Course checking script:**
  - language buttons `data-testid="lang-kk|lang-ru|lang-en"`, and `data-testid="menu"` if they are in a mobile menu;
  - `<html lang>` follows the language;
  - the eight `data-section` names;
  - `meta charset="utf-8"`, viewport meta and a meaningful title;
  - every image has `alt`;
  - no horizontal scroll at 375 px;
  - HTTPS only, no `http://` assets, no broken links.
- **Public repository:** no passwords, tokens, logins, phone number, address, grades, documents or private photos, including in history.
- **Honesty:** only real facts, tests, AI exchanges and checkpoints.
- **Vibe-coding platform:** Claude Code (Anthropic). The subscription was already in place before the course; nothing was bought for this assignment.
- **Repository structure:** exactly as in the course template.

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Deadline missed because of the size of the work | Medium | Fails the assignment | Plan of 12 small tasks. Fallback order: simplify the particle morph first, drop the form second. Never cut checker requirements or documents. |
| Incorrect or unnatural Kazakh translation | Medium | Requirement counted as incomplete | Omar proofreads the Kazakh and Russian texts on the live site before release. |
| Generated text makes false claims about Omar | Medium | Ethics / integrity issue | Content only from Omar's own statements (recorded in `ai/exchange-01.md`). Course descriptions are checked by Omar. |
| Secret (database password) committed to the public repo | Low | Account compromise | `src/api/config.php` is in `.gitignore`. Only `config.example.php` is committed. History is checked before release. |
| Hosting quirks (anti-bot page, ignored `.htaccess` headers, slow activation) | Medium | Some checks fail on the live site | Deploy early (morning of 2026-12-06). Test the live site in a real browser. Record limitations in `06_deployment.md`. |
| 3D animation is slow or breaks on some devices | Medium | Poor experience, performance NFR | Fewer particles on mobile. Static shape for reduced motion. Graceful fallback without WebGL. Library loaded after first render. |
| Site looks like another student's site | Low | Course failure for both | Own visual concept (personal particle shapes, own photo and 3D work) and own content. |
| Form abused by bots or spam | Medium | Junk in the database | Honeypot, CSRF token, rate limit, length limits. |

## Exclusions

- No login or restricted area (`has_auth: false`).
- No admin page for messages. Omar reads them in phpMyAdmin.
- No email sending (not available on the free host).
- No blog, CMS or extra languages beyond kk/ru/en.
- No photo gallery: one portrait in the intro only (Omar's decision, 2026-12-05; see `02_content_privacy.md`).

## Backlog and iterations

Priorities: **high** = required by the course or the checking script; **medium** = important for quality or the "versatile and detail-oriented" message.

**Iteration 1 — content and core experience (2026-12-05):** sections, three languages, navigation, responsiveness, accessibility, privacy statement.

**Iteration 2 — interaction, security and polish (2026-12-05 → 2026-12-06):** particle cloud, contact form with server-side security, performance, cross-browser checks, deployment.

| ID | Item | Priority | Iteration | Status |
|---|---|---|---|---|
| FR-01 | Language switch kk/ru/en with `<html lang>` | high | 1 | planned |
| FR-02 | Intro section | high | 1 | planned |
| FR-03 | Education section | high | 1 | planned |
| FR-04 | Subjects section | high | 1 | planned |
| FR-05 | Activities section | high | 1 | planned |
| FR-06 | Projects section | high | 1 | planned (project list pending from Omar) |
| FR-07 | Plans section | medium | 1 | planned |
| FR-09 | Privacy section | high | 1 | planned |
| FR-10 | Anchor navigation and mobile menu | high | 1 | planned |
| FR-12 | Remembered language and `?lang` | medium | 1 | planned |
| NFR-01 | Responsiveness | high | 1 | planned |
| NFR-02 | Usability | high | 1 | planned |
| NFR-03 | Accessibility | high | 1 | planned |
| NFR-04 | Privacy | high | 1 | planned |
| NFR-07 | Maintainability | medium | 1 | planned |
| FR-08 | Contact form | high | 2 | planned |
| FR-11 | Particle cloud | medium | 2 | planned |
| NFR-05 | Security | high | 2 | planned |
| NFR-06 | Performance | medium | 2 | planned |
| NFR-08 | Compatibility | medium | 2 | planned |

The status column is updated at the end of each iteration. Changes after each teacher supervision checkpoint are recorded in [`08_checkpoints.md`](08_checkpoints.md).
