# Decisions

## Lesson count: 7 + 72 is 79, and the 78 are all present

`content/curriculum.json` has 79 lesson entries. 78 of them match `wNN-dD` for weeks 1-13 and days 1-6. None of those IDs are missing or duplicated. `legacyId` 1 through 78 are unique. The extra entry is bonus lesson `w07-b1` (DDoS), which has no `legacyId`.

Before Week 2, 7 lessons were complete (`w01-d1`..`w01-d6` and `w07-b1`) and 72 were outlines. 7 + 72 = 79 because the bonus is counted in "complete" and is not one of the 78 daily lessons. The handover's "7 complete + 72 outlines" matches that inventory. It does not mean a daily ID is missing.

## Handover requirements vs the schema already on main

[docs/handover/SPEC_visual_and_collab_t412u_t413u.md](docs/handover/SPEC_visual_and_collab_t412u_t413u.md) describes lesson fields as explanations, videos, docs, visual config, exercises, interview items, flashcards, assessments, and project refs. `schema/lesson.schema.json` already stores those as `sections`, `videos`, `docs`, `visuals`, `exercises`, `interview`, `flashcards`, `assessments`, and `projectRefs`, and it rejects unknown properties. Week 1 lessons use that schema. Week 2 uses it too.

Beginner, intermediate, and advanced explanations are three `sections` headings. The 15 / 45 / extended modes are the existing quick / standard / deep minutes. Quick mode shows `summary`. Standard and deep show the three sections. Deep also shows troubleshooting. New visual types were not required; Week 2 uses the components already in `app/js/visuals.js`.

The handover's multi-AI owner list conflicts with the later instruction to drop external AI dependencies. The content and structure requirements from the handover are followed. The delegation model is not. Those task files were moved with `git mv` to `archive/` and are not the queue.

## One queue, no external owners

TASK_QUEUE.md is the ordered list of remaining work. Historical YAML status values were left as they were in the archive so the old plan stays readable. `tools/validate.mjs` still checks that those files have the original fields, and it looks in `archive/collab/tasks` so CI does not break.

Media research, visuals, and labs are part of each week's lesson task. They are not separate assignments for another tool.

## Spaced repetition and per-lesson progress

`app/js/app.js` already implemented an SM-2-style review (Again / Hard / Good / Easy) and stored cards in `localStorage` key `cyber-academy-v2`. Scheduling now lives in `CAStore.scheduleCard`. Card fields are still `due`, `ease`, `ivl`, `reps`, `lapses`, and `topic`. Existing decks keep working. The store version stays 2.

Per-lesson progress is a new optional object `progress[lessonId]` with `opened`, `status`, `mode`, `lastTab`, and `updated`. Completion remains `completed[lessonId]`, which is what export, the checkbox, and the smoke test already use. Import validation accepts `progress`.

## Project 1 milestone indexes

The single "Week 2 day 6, content pending" milestone was replaced by six Week 2 milestones in day order. A browser that had already checked that old checkbox stored it as `p1:m6`. That key now refers to Week 2 day 1. Week 1 milestones `p1:m0`..`p1:m5` are unchanged.

## Hosting

Learners use https://cyber-academy-4t1.pages.dev/, a Cloudflare Pages `pages.dev` hostname that deploys from `main`. That URL returned HTTP 200 and the app title on 2026-11-28. The GitHub Pages custom domain and DNS were not changed. The old `github.io` redirect can stay. It is not the learner URL.

## Week 3 project is Project 2

`content/curriculum.json` sets week 3 `project` to `p2`, not `p1`. Project 1 was left as it was after Week 2. Week 3 milestones were added to the Project 2 outline only. The full Project 2 guide, including GCP, stays a later task (T402) because it also depends on Week 4.

## Links

Only URLs that returned a real page, or YouTube IDs that oEmbed resolved, were added. Runtimes are recorded only when a primary page stated them. `unknown` is used otherwise, instead of a guessed length. LinkedIn Learning courses were added only when the course URL returned the course title. The one confirmed course was already in `content/videos.json`.
