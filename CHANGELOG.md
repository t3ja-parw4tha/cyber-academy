# Changelog

## 2026-12-01 (Week 10)

### Added

- Week 10 lessons `w10-d1`..`w10-d6` (Purview classification, DLP, data lifecycle, insider risk, DLP testing, data protection milestone), review `w10-r`, labs, and synthetic `labs/datasets/data-week10.json`.
- Project 4 Week 10 milestones. Week 7, Week 8, and Week 9 milestones were left in place. The full guide was not written. Week 11 was not started.
- Docs that returned HTTP 200: Purview overview, sensitivity labels, data loss prevention, retention, eDiscovery, Insider Risk Management, and DLP policy design. The marker in the dataset is fictional. No CMMC or ISO text is added this week.

### Changed

- Service worker `ca-2026-11-28-17`, one above main's `ca-2026-11-28-16`. Precache adds the six Week 10 lessons and `data-week10.json`. `visuals.js` and CSS were not edited.
- Visual QA in `tests/smoke.mjs` opens Weeks 1-10 plus `w07-b1`. Smoke: 2325/2325.

### Fixed

- An installed app checks for a new service worker on load and when the page becomes visible, at most once a minute, and reloads once when that worker takes control. The first install does not reload. Navigations, `index.html`, and the app JS and CSS are network-first while online and fall back to cache offline.

## 2026-12-01 (Week 9)

### Added

- Week 9 lessons `w09-d1`..`w09-d6` (ISO 27001, FedRAMP, CMMC, NIST 800-53, ServiceNow GRC, GRC milestone), review `w09-r`, labs, and synthetic `labs/datasets/grc-week9.json`.
- Project 4 Week 9 milestones. Week 7 and Week 8 milestones were left in place. The full guide was not written. Week 10 was not started.
- Docs that returned HTTP 200: FedRAMP homepage, NIST SP 800-53, SP 800-37, SP 800-171, the National Archives CUI page, and ServiceNow docs. The ISO standard page and the DoD CMMC page returned 403, so those texts are not quoted and no CMMC level is listed.

### Changed

- Service worker `ca-2026-11-28-16`, one above main's `ca-2026-11-28-15` (the SPL grid). Precache keeps the grid's list and adds the six Week 9 lessons and `grc-week9.json`. `visuals.js` and CSS were not edited on this branch.
- Visual QA in `tests/smoke.mjs` now opens Weeks 1-9 plus `w07-b1`. Smoke after the rebase: 2097/2097.

## 2026-12-01 (grid flow rows)

### Fixed

- Desktop chains, including the SPL pipeline, use a CSS grid of equal column tracks. Row gap is 20px. A directional arrow is drawn only between two cards on the same row. Between rows, a full-width line names the next step ("↩ continues at step 3") so the wrap does not point at the card on the right. Cards in a row share one height.
- Service worker cache name `ca-2026-11-28-15`, above Week 8's `ca-2026-11-28-14`. Week 8 lessons and `vuln-week8.json` stay in the precache.

## 2026-12-01 (Week 8)

### Added

- Week 8 lessons `w08-d1`..`w08-d6` (Tenable and CVSS, Rapid7, Qualys, EPSS and KEV, remediation and validation, vulnerability milestone), review `w08-r`, labs, and synthetic `labs/datasets/vuln-week8.json`.
- Project 4 Week 8 milestones. Week 7 milestones were left in place. The full guide was not written. Week 9 was not started.
- EPSS values read from the FIRST API on 2026-12-01, and KEV `dateAdded` values from the CISA catalog dated 2026-11-30. The lessons say those figures move. No exploit steps.

### Changed

- Service worker `ca-2026-11-28-14`. `main` was `ca-2026-11-28-12`. Precache adds the six Week 8 lessons and `vuln-week8.json`. `visuals.js` and CSS were not edited on the Week 8 branch.

## 2026-12-01 (Week 7)

### Added

- Week 7 lessons `w07-d1`..`w07-d6` (Palo Alto, Fortinet, Zscaler, Netskope, network troubleshooting, network milestone), review `w07-r`, labs, and synthetic `labs/datasets/network-week7.json`.
- Project 4 Week 7 milestones. The full Project 4 guide was not written. Week 8 was not started.
- The DDoS bonus `w07-b1` now uses Beginner, Intermediate, and Advanced sections. The simulator is unchanged.
- Docs that returned HTTP 200: Palo Alto App-ID overview, Fortinet's stateful-firewall glossary, Zscaler's ZTNA glossary, Netskope's CASB and SASE pages, and RFC 1035. LinkedIn Learning "Firewall Administration Essential Training" returned HTTP 200 and that title.

### Fixed

- While offline, the service worker returns the cached response and does not call `fetch`. A failed `fetch` was logged as `net::ERR_FAILED` even when the cache had the file. The maskable icon and `favicon.ico` are now precached. Complete lesson files were already on the list.

### Changed

- Rebased onto `eb5b72b` (`ca-2026-11-28-11`). This branch uses `ca-2026-11-28-12`. `visuals.js` and CSS were not edited.

## 2026-12-01 (wrapped flow rows)

### Fixed

- Wrapped desktop chains (including the SPL pipeline and the Week 6 diagrams) keep a 16px row gap, the same as the column gap. A connector is hidden when the next card wraps to the next row, and cards on one row share a height.
- Service worker cache name `ca-2026-11-28-11`, above Week 6's `ca-2026-11-28-10`. Week 6 lessons and `pam-week6.json` stay in the precache.

## 2026-12-01 (Week 6)

### Added

- Week 6 lessons `w06-d1`..`w06-d6` (PAM fundamentals, CyberArk, SailPoint, Saviynt, PAM incident, identity governance milestone), review `w06-r`, labs, and synthetic `labs/datasets/pam-week6.json`.
- Project 3 Week 6 milestones. The full Project 3 guide was not written. Week 7 was not started.
- YouTube entries confirmed with oEmbed on 2026-12-01 (Microsoft Mechanics, Microsoft Azure, SailPoint, Saviynt, Saviynt University). Catalog CyberArk videos were reused after the same check. Durations for new ids stay `unknown`.
- Smoke checks for `w06-d1` sections and `w06-d6` assessment, plus a search check that `just-in-time` hits `w06-d1`. The outline check now opens `w07-d1`. Week 6 is included in the visual readability checks. Full suite after rebase: 1379/1379.

### Changed

- Rebased onto `b91ae3d` (visual polish, `ca-2026-11-28-8`). Service worker cache name `ca-2026-11-28-10`. Precache keeps the visual-polish set and adds the six Week 6 lessons and `pam-week6.json`. Week 6 diagrams stay config for the shared renderer. `visuals.js` and CSS were not edited on this branch.

## 2026-12-01 (visual readability)

### Changed

- Visual component library and its CSS, including the Week 5 diagrams. Diagrams use the full content width, 16px body type, at least 14px labels, and a 1.5 line-height. Below 720px, step flows stack and connectors point down. At 720px and wider they run left to right and wrap to another row.
- The SPL pipeline (Week 1 day 2) is numbered cards. Each SPL command is a monospace chip, separate from the plain-language line. Pipe connectors sit in the gap between cards. Expand opens the same diagram in a dialog.
- Every visual has an Expand control (dialog, Escape, Close, focus trap, safe-area insets), a step explanation panel, and keyboard steps. The DDoS canvas uses device pixels and pauses while off screen.
- Service worker cache name `ca-2026-11-28-8`, above Week 5's `ca-2026-11-28-7`. Week 5 lessons and `identity-week5.json` stay in the precache.

### Added

- Smoke checks for Weeks 1-5 and `w07-b1` on iPhone 390×844 and desktop 1280×900: no horizontal overflow outside an intentional scroller, visual text at least 14px, expand opens and closes, and choosing a step updates the explanation.

## 2026-12-01 (Week 5)

### Added

- Week 5 lessons `w05-d1`..`w05-d6` (Active Directory, Entra ID, Okta and Ping, OAuth and OIDC, identity lifecycle, IAM milestone), review `w05-r`, labs, and synthetic `labs/datasets/identity-week5.json`.
- Project 3 Week 5 milestones. The full Project 3 guide, including privileged access, is still unwritten. Week 6 was not started.
- YouTube entries confirmed with oEmbed on 2026-12-01, and documentation pages that returned HTTP 200. Durations stay `unknown` where oEmbed does not return a runtime.
- Smoke checks for `w05-d1` sections and `w05-d6` assessment, plus a search check that `Kerberos` hits `w05-d1`. The outline check now opens `w06-d1`. Full suite on that change: 92/92.

### Changed

- Service worker cache name `ca-2026-11-28-7`. Precache adds the six Week 5 lessons and `identity-week5.json`.

## 2026-11-28 (search)

### Fixed

- Search no longer rebuilds the page, or the input, on each key. Results update in `#sresults` from an in-memory index. Focus, caret, and IME composition stay put.

### Added

- Smoke checks, on iPhone 390×844 and desktop 1280×900, for search focus, caret, input identity, lesson-fetch silence, keystroke and long-task budgets, a 5× index query, and route-navigation time. Suite result on that change: 86/86 (was 66/66).

### Changed

- Service worker cache name `ca-2026-11-28-4` for the search change. Week 4, rebased on top, uses `ca-2026-11-28-5`.

## 2026-11-28 (Week 4)

### Added

- Week 4 lessons `w04-d1`..`w04-d6` (GCP IAM, GCP logging, Google SecOps, Elastic, QRadar, multi-cloud milestone), review `w04-r`, labs, and synthetic `labs/datasets/gcp-week4.json`.
- Project 2 Week 4 milestones. The full Project 2 guide is still unwritten.
- 11 YouTube entries confirmed with oEmbed, and documentation pages that returned HTTP 200. QRadar lessons cite the product page because `ibm.com/docs` returned 403.
- Week 4 smoke checks, plus a search check that `service account` hits `w04-d1` in the index from `b933087`. Full suite after rebase: 89/89. No `app.js` change.

### Changed

- Service worker cache name `ca-2026-11-28-5`. Precache keeps every lesson and dataset from `main` and adds the Week 4 lessons and `gcp-week4.json`.

## 2026-11-28 (Week 3)

### Added

- Week 3 lessons `w03-d1`..`w03-d6` (IAM, CloudTrail, GuardDuty, Security Hub, Wiz and CNAPP, AWS milestone), review `w03-r`, labs, and synthetic `labs/datasets/aws-week3.json`.
- Project 2 Week 3 milestones on the outline. The full Project 2 guide is still unwritten. Project 1 was not changed.
- 10 YouTube entries (Amazon Web Services, AWS Events, Wiz, IBM Technology) and 10 AWS documentation resources. Titles confirmed with oEmbed. Runtimes left `unknown`.
- Two smoke checks. Suite result: 66/66.

### Changed

- Service worker cache name `ca-2026-11-28-3`, precaching the Week 3 lessons and dataset.
- Outline project pages show milestones when a full guide does not exist yet.
- Official learner URL recorded as https://cyber-academy-4t1.pages.dev/. Hosting blocker marked resolved. DNS and GitHub Pages custom domain were not changed.

## 2026-11-28

### Added

- Week 2 lessons `w02-d1`..`w02-d6`, review `w02-r`, labs, and synthetic `labs/datasets/endpoint-week2.csv`.
- Project 1 milestones for Week 2 days 1-6.
- 16 YouTube entries and 10 documentation resources, each checked on 2026-11-28. Runtimes left `unknown` when oEmbed did not provide them.
- `CAStore.scheduleCard`, `ensureCard`, `touchLesson`, and `setLessonComplete`. Per-lesson `progress` in the existing localStorage record.
- Root records: `ROADMAP.md` (renamed from `roadmap.md`), `PROGRESS.md`, `TASK_QUEUE.md`, `DECISIONS.md`, `BLOCKERS.md`, `CHANGELOG.md`.
- `archive/README.md`. `.collab/` and `contrib/prompts/` moved there with `git mv`.
- Three smoke checks for Week 2. Suite result: 64/64 (previously 61/61).
- A smoke job in `.github/workflows/validate.yml`.

### Changed

- Service worker cache name `ca-2026-11-28-2`, with the new lesson files and CSV precached.
- Week 2 review quizzes render for any `wNN-r` that has completed lessons, not only Week 1.
- Outline and project copy no longer points at an external AI task manifest.

## 2026-11-28 (already on main, before this change)

- Phase 1 app, Week 1, DDoS bonus, catalogs, Project 1 Week 1, validator, and smoke test.
- Handover note `docs/handover/SPEC_visual_and_collab_t412u_t413u.md`.
