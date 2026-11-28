# Task queue

One ordered list. No external owner. The next assignment is the first item under Open. Historical YAML is in [archive/collab/tasks](archive/collab/tasks) and is not scheduled. Requirements background: [docs/handover/SPEC_visual_and_collab_t412u_t413u.md](docs/handover/SPEC_visual_and_collab_t412u_t413u.md).

Status values: `done`, `next`, `queued`, `blocked`, `superseded`.

## Open

### T103-lessons-w03 — next

- **Scope:** Week 3 AWS security. Full lessons `w03-d1` AWS IAM, `w03-d2` CloudTrail, `w03-d3` GuardDuty, `w03-d4` Security Hub, `w03-d5` Wiz and CNAPP, `w03-d6` AWS milestone. Include beginner / intermediate / advanced sections, quick 15 / standard 45 / deep modes, visuals from the existing component library, assessments (diagram, order, label, chart, spot-path), flashcards, interview items, verified docs and videos, the Week 3 labs, and review `w03-r`. Add only the Week 3 milestones to Project 2; do not write the full P2 guide yet.
- **Inputs:** `content/curriculum.json` week 3 outlines, `schema/lesson.schema.json`, `schema/visual-components.md`, `templates/lesson.template.json`, `content/lessons/w02/w02-d1.json` as a second completed example, `labs/labs.json` `lab-w03-*`, `projects/projects.json` `p2`.
- **Acceptance:** `node tools/validate.mjs` passes. Each lesson is `complete` in the curriculum and precached in `sw.js` with `VERSION` bumped. Labs are free or explicitly cost-warned. Every new URL is checked (YouTube oEmbed or HTTP 200). No invented links. Smoke test stays at least 64/64. `PROGRESS.md` and this queue updated.
- **Depends on:** T000 (done). Not on an external media or visual task.
- **Status:** next

### T104-lessons-w04 — queued

- **Scope:** Week 4 GCP and SIEM (`w04-d1`..`w04-d6`), review `w04-r`, Week 4 labs, visuals, verified links. Same shape as Week 2.
- **Inputs:** Week 4 outlines in `content/curriculum.json`, Week 2 or Week 3 lesson files, `lab-w04-*`.
- **Acceptance:** Same bar as T103.
- **Depends on:** T103.
- **Status:** queued

### T402-p2-guide — queued

- **Scope:** Full Project 2 guide (multi-cloud monitoring) at the same depth as Project 1: architecture, setup, milestones, steps, tests, troubleshooting, interview prompts, cost warning.
- **Inputs:** `projects/projects.json` `p1` as the pattern, `p2` outline, completed Week 3 and Week 4 lessons.
- **Acceptance:** Validator passes. Cloud steps prefer sample logs. Any real cloud use carries a budget warning and cleanup.
- **Depends on:** T103, T104.
- **Status:** queued

### T105-lessons-w05 — queued

- **Scope:** Week 5 identity and access (`w05-d1`..`w05-d6`), `w05-r`, labs, verified links.
- **Inputs:** Week 5 outlines, `lab-w05-*`.
- **Acceptance:** Same bar as T103.
- **Depends on:** T104.
- **Status:** queued

### T106-lessons-w06 — queued

- **Scope:** Week 6 PAM and governance (`w06-d1`..`w06-d6`), `w06-r`, labs, verified links.
- **Inputs:** Week 6 outlines, `lab-w06-*`.
- **Acceptance:** Same bar as T103. Product labs that need a paid tenant stay paper designs or say so.
- **Depends on:** T105.
- **Status:** queued

### T403-p3-guide — queued

- **Scope:** Full Project 3 identity and privileged-access guide, modeled on Project 1.
- **Inputs:** `projects/projects.json` `p3`, Weeks 5 and 6 lessons.
- **Acceptance:** Validator passes. Simulations labeled as simulations.
- **Depends on:** T105, T106.
- **Status:** queued

### T107-lessons-w07 — queued

- **Scope:** Week 7 network security daily lessons `w07-d1`..`w07-d6` and `w07-r`. Do not rewrite bonus `w07-b1`.
- **Inputs:** Week 7 outlines, completed `w07-b1` as a visual reference, `lab-w07-*` except the DDoS lab already completed.
- **Acceptance:** Same bar as T103. `w07-b1` remains complete and unchanged unless a validator failure requires a fix.
- **Depends on:** T106.
- **Status:** queued

### T108-lessons-w08 — queued

- **Scope:** Week 8 vulnerability management (`w08-d1`..`w08-d6`), `w08-r`, labs, verified links.
- **Inputs:** Week 8 outlines, `lab-w08-*`.
- **Acceptance:** Same bar as T103. EPSS and KEV examples use public CVE pages, not invented scores.
- **Depends on:** T107.
- **Status:** queued

### T109-lessons-w09 — queued

- **Scope:** Week 9 GRC (`w09-d1`..`w09-d6`), `w09-r`, labs, verified links.
- **Inputs:** Week 9 outlines, `lab-w09-*`.
- **Acceptance:** Same bar as T103. Cite the official standard or catalog page you actually opened.
- **Depends on:** T108.
- **Status:** queued

### T110-lessons-w10 — queued

- **Scope:** Week 10 data protection (`w10-d1`..`w10-d6`), `w10-r`, labs, verified links.
- **Inputs:** Week 10 outlines, `lab-w10-*`.
- **Acceptance:** Same bar as T103. DLP labs use synthetic documents only.
- **Depends on:** T109.
- **Status:** queued

### T404-p4-guide — queued

- **Scope:** Full Project 4 enterprise assessment guide, including the existing DDoS section pointer.
- **Inputs:** `projects/projects.json` `p4`, Weeks 7-10 lessons, `w07-b1`.
- **Acceptance:** Validator passes. Scanner labs stay on hosts the learner owns, with the existing cost warning.
- **Depends on:** T107, T108, T109, T110.
- **Status:** queued

### T111-lessons-w11 — queued

- **Scope:** Week 11 DevSecOps (`w11-d1`..`w11-d6`), `w11-r`, labs, verified links.
- **Inputs:** Week 11 outlines, `lab-w11-*`.
- **Acceptance:** Same bar as T103. Labs run locally. No paid cluster.
- **Depends on:** T110.
- **Status:** queued

### T112-lessons-w12 — queued

- **Scope:** Week 12 programming and application security (`w12-d1`..`w12-d6`), `w12-r`, labs, verified links.
- **Inputs:** Week 12 outlines, `lab-w12-*`.
- **Acceptance:** Same bar as T103. Sample code does not include exploit payloads.
- **Depends on:** T111.
- **Status:** queued

### T405-p5-guide — queued

- **Scope:** Full Project 5 DevSecOps pipeline guide, modeled on Project 1.
- **Inputs:** `projects/projects.json` `p5`, Weeks 11 and 12 lessons.
- **Acceptance:** Validator passes. Pipeline examples do not contain secrets.
- **Depends on:** T111, T112.
- **Status:** queued

### T113-lessons-w13 — queued

- **Scope:** Week 13 interview intensive (`w13-d1`..`w13-d6`) and `w13-r`.
- **Inputs:** Week 13 outlines, completed lessons from earlier weeks, `content/interview.json`.
- **Acceptance:** Same bar as T103. Answers describe lab work as lab work.
- **Depends on:** T112.
- **Status:** queued

### T501-skill-demand — queued

- **Scope:** A short, sourced note on which tools in this curriculum show up often in public security job descriptions, used only to order later polish. Not a lesson and not a job application.
- **Inputs:** Public job-board or vendor career pages you can actually open. No scraper against a logged-in account.
- **Acceptance:** Every number has a source URL and a date. If the pages cannot be fetched, write that and stop. Do not invent demand figures.
- **Depends on:** none. Do not start this ahead of T103.
- **Status:** queued

### T900-iphone-test — blocked

- **Scope:** On a physical iPhone: Safari, Add to Home Screen, standalone display, offline lesson, progress still there after a restart.
- **Inputs:** A device, and a URL that actually serves the app (see BLOCKERS.md).
- **Acceptance:** Notes in PROGRESS.md for icon, standalone, offline, and safe areas.
- **Depends on:** hosting, or a tunnel the owner chooses. Headless 390x844 coverage is already in `tests/smoke.mjs`.
- **Status:** blocked

## Superseded (do not schedule)

These archive tasks are covered by the week items above. Their YAML files stay in `archive/collab/tasks` unchanged.

| ID | Was | Now |
|---|---|---|
| T120-review-days | Review days `w02-r`..`w13-r` as a separate batch | `w02-r` is done. Each later week item includes that week's review. |
| T201-media-research | Videos and docs, weeks 2-5, separate owner | Week 2 media is done. Later weeks include their own verified links. |
| T202-media-research | Weeks 6-9 media | Folded into T106-T109. |
| T203-media-research | Weeks 10-13 media | Folded into T110-T113. |
| T301-visuals | Visuals weeks 2-5 | Week 2 visuals are in the lesson files. Later weeks include visuals. |
| T302-visuals | Weeks 6-9 | Folded into those week items. |
| T303-visuals | Weeks 10-13 | Folded into those week items. |
| T410-labs-w03-w13 | Upgrade outline labs | Folded into each week item. |

## Done

| ID | Scope | Status |
|---|---|---|
| T000-architecture | Schema, template, visual library, validator, CI | done (Phase 1) |
| T001-week1-lessons | `w01-d1`..`w01-d6` | done |
| T002-ddos-lesson | `w07-b1` | done |
| T003-video-catalog-seed | Initial verified catalogs | done |
| T004-p1-week1 | Project 1 Week 1 guide | done |
| T102-lessons-w02 | `w02-d1`..`w02-d6` and `w02-r` | done in this change |
| T401-p1-week2 | Project 1 Week 2 milestones, Week 2 labs, `endpoint-week2.csv` | done in this change |
