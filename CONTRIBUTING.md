# Contributing to Cyber Academy

Cyber Academy is a static PWA. **Content is JSON (source of truth); the app renders it.** Contributors (human or AI) edit content files, never generated HTML.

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
| `.collab/tasks/*.yaml` | task manifest (owner, status, inputs/outputs, acceptance) |
| `contrib/prompts/*.md` | copy-ready prompts for each AI contributor |

## Workflow
1. Pick your task in `.collab/tasks/` (owner = you, status `assigned`). Set `in_progress`.
2. Branch: `content/wNN-lessons`, `media/...`, `visuals/wNN`, `labs/...`, `projects/pN`.
3. Copy `templates/lesson.template.json` for new lessons; follow `schema/README.md` and `schema/visual-components.md`.
4. Run checks locally:
   ```bash
   node tools/validate.mjs          # schema + IDs + refs + task manifest + secret scan
   node tools/check_links.mjs       # links (403/429 = warning, 404 = must fix)
   python3 -m http.server 8000      # open http://localhost:8000
   node tests/smoke.mjs http://localhost:8000/   # optional: needs playwright-core + Chrome
   ```
5. Open a PR; set task status `validation`. CI (`.github/workflows/validate.yml`, free GitHub Actions) must pass. Lead dev reviews and sets `accepted`.

## Rules
- Never include private information (learner identity, employers, finances, immigration, career/job-tracker data, credentials). Datasets use RFC 5737 IPs and fictional users.
- Never invent URLs. Verify every link (YouTube via oEmbed). Label access: `free`, `subscription` (LinkedIn Learning), `trial`.
- Never claim the learner's personal experience; describe labs as simulated / home-lab work.
- No paid services, purchases or billing. Cloud labs carry a cost warning, budget alert and cleanup.
- Never download, re-host or cache third-party course videos.
- Stable IDs never change. Edit only the paths listed in your task's `outputs`.
- When publishing a lesson: lesson `status: complete`, curriculum entry `status: complete` + `file`, add path to `sw.js` CORE, bump `VERSION` in `sw.js`.
