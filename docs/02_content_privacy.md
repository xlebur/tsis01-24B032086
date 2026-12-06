# Content, privacy and ethics

## Content inventory (kk, ru, en)

Every text item exists in all three languages in `src/js/i18n.js`. The **Source** column says where the fact comes from. "Omar (2026-12-05)" means Omar's own statement during planning, recorded word for word in [`ai/exchange-01.md`](../ai/exchange-01.md).

| # | Item | Section | kk | ru | en | Source | Owner |
|---|---|---|---|---|---|---|---|
| 1 | Name and role (3rd-year IT student, KBTU, heading into cyber security) | intro | ✔ | ✔ | ✔ | Omar (2026-12-05) | Omar |
| 2 | List of "sides": security, video, 3D, community | intro | ✔ | ✔ | ✔ | Omar (2026-12-05) | Omar |
| 3 | KBTU, School of Information Technology and Engineering, major Information Technology | education | ✔ | ✔ | ✔ | Omar (2026-12-05) | Omar |
| 4 | Bilim Innovation Lyceum, Atyrau (grades 7–11; corrected by Omar 2026-12-06) | education | ✔ | ✔ | ✔ | Omar (2026-12-05) | Omar |
| 5 | Self-chosen cyber-security electives | education / subjects | ✔ | ✔ | ✔ | Omar (2026-12-05) | Omar |
| 6 | Courses: Cyber Security Fundamentals, Algorithms and Data Structures, Applied Cryptography, Networks and Security | subjects | ✔ | ✔ | ✔ | Omar (2026-12-05) | Omar |
| 7 | One-sentence description of each course | subjects | ✔ | ✔ | ✔ | Drafted by the AI from the course titles; **checked by Omar** against the real courses | Omar |
| 8 | Vice-president, óte entertainment | activities | ✔ | ✔ | ✔ | Omar (2026-12-05) | Omar (organisation name belongs to the organisation) |
| 9 | Co-founder, Jas Art Comedy | activities | ✔ | ✔ | ✔ | Omar (2026-12-05) | Omar (organisation name belongs to the organisation) |
| 10 | Lyceum: minister of media (grades 10–11), volleyball team captain (grade 11), geography olympiad silver at the regional olympiad (added 2026-12-06) | activities | ✔ | ✔ | ✔ | Omar (2026-12-05) | Omar |
| 11 | Hobbies: filming, video editing, cinematography, Blender 3D, vibe coding, LLMs | activities | ✔ | ✔ | ✔ | Omar (2026-12-05) | Omar |
| 12 | Sports: volleyball, football, chess | activities | ✔ | ✔ | ✔ | Omar (2026-12-05) | Omar |
| 13 | Projects (3–4, with safe links) | projects | pending | pending | pending | Omar (to be provided) | Omar |
| 14 | Plans: cyber security, penetration testing | plans | ✔ | ✔ | ✔ | Omar (2026-12-05) | Omar |
| 15 | Telegram `@Urazakov_Omar`, GitHub `xlebur` | contact | ✔ | ✔ | ✔ | Omar (2026-12-05) | Omar |
| 16 | Contact form labels, hints, validation and status messages | contact | ✔ | ✔ | ✔ | Written for this site | Omar |
| 17 | Privacy statement | privacy | ✔ | ✔ | ✔ | Written for this site | Omar |
| 18 | Navigation labels, button labels, page title and meta description, 404 page | all | ✔ | ✔ | ✔ | Written for this site | Omar |
| 19 | Particle shapes (lock, camera, volleyball, chess knight) | background | n/a | n/a | n/a | Generated in code for this site (`src/js/shapes.js`) | Omar |
| 20 | Three.js library | background | n/a | n/a | n/a | three.js authors | MIT licence, see [`LICENSES.md`](../LICENSES.md) |
| 21 | Photo of Omar (`src/media/avatar.webp`) | intro | alt ✔ | alt ✔ | alt ✔ | Provided by Omar for this site on 2026-12-05; re-encoded to 320×320 WebP with all metadata (EXIF, GPS) removed | Omar |
| 22 | Software projects with links to their public code: file hub (github.com/xlebur/homehub) and ticket sales bot for óte entertainment (github.com/xlebur/ticket-bot); chess/piano trainer and learning platform removed by Omar on 2026-12-06 (no code to show). Public copies hold no tokens, keys, form IDs or buyer data; test data in the bot is fictional | projects | ✔ | ✔ | ✔ | Omar's own list, 2026-12-05; descriptions written from it without adding features or status | Omar |
| 23 | 3D works: iris render, glowing-hexagon head animation, flower animation, three cookie shots — multiplying, breaking, dropping into milk (`src/media/eye.*`, `hex-head.*`, `flower.*`, `cookie-*.*`) | projects | ✔ | ✔ | ✔ | Omar's own Blender renders, re-encoded for the web (WebM + MP4, WebP posters, metadata removed) | Omar |
| 24 | Chess: 2nd category; TETR.IO: top 19 in Kazakhstan, link to the public profile ch.tetr.io/u/xleby; two-time champion of the university inter-organisation football tournament; 3rd place, western regional volleyball tournament (Oral, 2024, as engraved on the cup). Omar's photos of the team and the cup were shown as evidence and are not published (other people in the team photo) | activities | ✔ | ✔ | ✔ | Omar (2026-12-06) | Omar |

The only photograph is Omar's own portrait (row 21), added at his request. The 3D media are his own renders (row 23). The site uses **no certificates or third-party images or icons**. Anything added later gets a row here and in `LICENSES.md` with its source, owner and licence before release.

## Public / private / omitted

| Personal detail | Classification | Reason |
|---|---|---|
| First name and surname | Public, shown as **Omar Urazakov** (Omar's chosen form, 2026-12-05) | Needed to identify the site's owner. |
| University, school, major, year of study | Public | Required by the assignment. Not sensitive. |
| Previous school and city (Atyrau) | Public | Required by the assignment. A city is not an address. |
| Roles in organisations and the lyceum | Public | Omar's own roles, stated by him. |
| Hobbies and sports | Public | Low sensitivity. Supports the "versatile" message. |
| Telegram username, GitHub username | Public | Professional contact channels chosen by Omar. |
| Personal email address | **Private** | Not shown. Visitors use the contact form instead. |
| Student ID | **Private** on the site / public in the repo name | The course requires the repository to be named `tsis01-<StudentID>`. The site itself does not show it. |
| Photo of Omar | **Public** (his decision, 2026-12-05) | One small portrait in the intro. EXIF and GPS data were stripped before publishing; an automated test (`tests/content.spec.js`) fails if any image in `src/media` carries EXIF. |
| Phone number, home address | **Omitted** | Forbidden by the assignment. Not needed. |
| Grades, transcripts, documents, certificates | **Omitted** | Forbidden by the assignment. |
| Names or photos of other people (team-mates, organisation members) | **Omitted** | No permission collected. Not needed. |
| Messages sent through the form | **Private** | Stored in the hosting database. Readable only by Omar. Never published. |

## Permissions

- The site mentions only **Omar's own role** in óte entertainment and Jas Art Comedy. It does not mention other members, show their photos or use the organisations' logos. For that reason no separate permission is needed. If logos or photos are added later, Omar must first get written permission from the organisation.
- No information or photographs about other people are published.

## Risk assessment: oversharing, copyright, false claims, bias, account security

| Risk | What could go wrong | Measures taken |
|---|---|---|
| **Oversharing** | Too much personal data in a public site and public repo (address, phone, ID documents, private photos). | The classification table above is applied. No phone, address, grades, documents or personal email are shown. Form messages stay in a private database. The repository is checked for personal data before the `v1.0` tag. |
| **Copyright** | Using photos, icons, fonts or code without a licence. | No third-party images or icons. The Inter font is OFL-licensed and served from the site itself (no font CDN). The one reused library (Three.js) is MIT-licensed and listed in `LICENSES.md`. Particle shapes are generated in code for this site. |
| **False claims** | The AI writes achievements, skills or course content that are not true. | Facts come only from Omar's own statements (exchange 01). Course descriptions are drafts that Omar checks against the real courses. Nothing is added about awards, certificates or employment that Omar did not state. |
| **Bias in generated text** | AI-generated translations or descriptions could be stereotyped or overstated in self-promotion, or the Kazakh text could read as machine-translated. | Neutral, factual tone. Omar proofreads the Kazakh and Russian texts himself. No comparison with or judgement of other people or groups. |
| **Account security** | Takeover of the GitHub or InfinityFree account would let someone deface the site or read form messages. | Strong unique passwords and two-factor authentication on GitHub. Hosting and database passwords never go into the repository or the AI chat. `config.php` is excluded from git. |

## Contact method

Visitors contact Omar through:
1. **The contact form** in the `contact` section. Only name, email and message are needed. Messages are stored in the hosting database and are not public.
2. **Telegram** — https://t.me/Urazakov_Omar.
3. **GitHub** — https://github.com/xlebur.

No phone number or personal email address is published.
