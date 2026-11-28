# Contributing to Cyber Academy

Cyber Academy is a static PWA. **Content is JSON (source of truth); the app renders it.** Edit content files, never generated HTML.

## Where things live
| Path | What |
|---|---|
| `content/curriculum.json` | 13 weeks, 78 stable lesson IDs (+ bonus/review), outlines for unfinished lessons |
| `content/lessons/wNN/<id>.json` | complete lessons (schema: `schema/lesson.schema.json`) |
| `content/videos.json` | verified YouTube videos + LinkedIn Learning courses |
| `content/resources.json` | verified docs / standards / tools |
| `content/library.json`, `content/interview.json` | reference articles, general interview bank |
| `labs/labs.json`, `labs/datasets/` | labs and synthetic datasets |
| `projects/projects.json` | 5 portfolio project tracks |
| `app/` | code: `js/visuals.js` (component library), `js/assess.js`, `js/store.js`, `js/app.js`, `css/app.css` |
| `TASK_QUEUE.md` | ordered queue of the next work (id, scope, inputs, acceptance, status) |
| `PROGRESS.md`, `DECISIONS.md`, `BLOCKERS.md`, `CHANGELOG.md`, `ROADMAP.md` | resume notes for a fresh agent |
| `docs/handover/` | requirements summary from the previous contributor |
| `archive/` | historical multi-AI task files and prompts; not the live process |

## Workflow
1. Take the next open item in `TASK_QUEUE.md`. One developer owns the queue. Do not assign work to an external AI product.
2. Branch from `main`.
3. Copy `templates/lesson.template.json` for new lessons; follow `schema/README.md` and `schema/visual-components.md`.
4. Run checks locally:
   ```bash
   node tools/validate.mjs          # schema + IDs + refs + task manifest + secret scan
   node tools/check_links.mjs       # links (403/429 = warning, 404 = must fix)
   python3 -m http.server 8000      # open http://localhost:8000
   node tests/smoke.mjs http://localhost:8000/   # optional: needs playwright-core + Chrome
   ```
5. Open a PR. CI (`.github/workflows/validate.yml`, free GitHub Actions) must pass. Move the queue item to done in `TASK_QUEUE.md` when it merges, and record the result in `PROGRESS.md`.

## Rules
- Never include private information (learner identity, employers, finances, immigration, career/job-tracker data, credentials). Datasets use RFC 5737 IPs and fictional users.
- Never invent URLs. Verify every link (YouTube via oEmbed). Label access: `free`, `subscription` (LinkedIn Learning), `trial`.
- Never claim the learner's personal experience; describe labs as simulated / home-lab work.
- No paid services, purchases or billing. Cloud labs carry a cost warning, budget alert and cleanup.
- Never download, re-host or cache third-party course videos.
- Stable IDs never change. Edit the paths named by the queue item you are doing.
- When publishing a lesson: lesson `status: complete`, curriculum entry `status: complete` + `file`, add path to `sw.js` CORE, bump `VERSION` in `sw.js`.
