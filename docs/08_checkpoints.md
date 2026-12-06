# Supervision checkpoints

Each checkpoint is a point where I (Omar) stopped the AI agent, looked at what it had produced and decided what
happens next. The checkpoints below are my own supervision of the agent. Dates are in UTC+5.

## 01 Requirements

- **When:** 2026-12-05, before any code (commits `c1e39ac`, `363604e`).
- **What I checked:** the agent's questions about audience, goals and content; the requirements baseline and the
  content/privacy table.
- **Decisions:** the site should show me as someone who cares about details; facts only from my own messages; no
  phone, address, email or grades on the site; surname and photo decided later (both added on 2026-12-05).
- **Evidence:** [`ai/exchange-01.md`](../ai/exchange-01.md), [`requirements.csv`](requirements.csv),
  [`02_content_privacy.md`](02_content_privacy.md).

## 02 Design

- **When:** 2026-12-05 (commit `9eee006`).
- **What I checked:** browser mockups of visual directions, the 3D idea, the architecture.
- **Decisions:** I chose the "terminal" mockup and asked for a 3D animation on the main screen that follows the
  scroll; static site with a PHP contact form on InfinityFree.
- **Evidence:** [`03_design.md`](03_design.md), [`diagrams/`](diagrams/), `ai/exchange-01.md`.

## 03 Prototype

- **When:** 2026-12-05, after the first generated version (`f31ade7`) and the full first version with my content
  (`54968e0`).
- **What I checked:** I opened the site and read it as a visitor.
- **Decisions:** I rejected the terminal look: the monospace text was hard to read, the particles looked cheap and the
  shapes changed too fast. I kept the main screen and the chosen objects and let the agent choose the new style.
  Result: commit `2563031`.
- **Evidence:** [`ai/exchange-05.md`](../ai/exchange-05.md), `docs/tests.csv` T-15.

## 04 Quality

- **When:** 2026-12-06 (commits `dc872c6`, `6aef16b`).
- **What I checked:** the redesigned site; the projects section; what can be published on GitHub.
- **Decisions:** kept the design; added my cookie animations, lyceum years 7–11, sport results, chess, TETR.IO and
  the geography olympiad; removed two projects without code; published the code of my file hub and ticket bot after
  the agent removed private data; reported the still particles (cause: my Windows reduced-motion setting).
- **Evidence:** [`ai/exchange-04.md`](../ai/exchange-04.md), [`ai/exchange-06.md`](../ai/exchange-06.md),
  [`05_ai_review.md`](05_ai_review.md); full suite 236 passed / 4 skipped.

## 05 Launch

- **When:** 2026-12-06 (commit `380ad21`).
- **What I checked:** I uploaded the release archive, created the database and `config.php` on the server and sent a
  test message through the live form.
- **Decisions:** launch; the remaining limitations are listed in `06_deployment.md` and `04_testing.md`.
- **Evidence:** [`06_deployment.md`](06_deployment.md), [`ai/exchange-03.md`](../ai/exchange-03.md), screenshots
  `docs/evidence/deploy-*.png`.
