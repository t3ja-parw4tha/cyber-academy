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

## Week 5 project is Project 3

Week 5's curriculum project is `p3` (identity and privileged access), not Project 1 or Project 2. Six Week 5 milestones were added to the Project 3 outline. Status stays `outline` because the full guide also needs Week 6. Project 1 and Project 2 milestones were not edited. `visuals.js` and CSS were not edited; a concurrent visual polish was already using those files and service worker `ca-2026-11-28-6`. This branch rebased onto `main` at `ace2bca` (`ca-2026-11-28-5`) and set the cache name to `ca-2026-11-28-7`.

Week 5 links were checked on 2026-12-01. YouTube titles come from oEmbed. New docs that returned HTTP 200 include Microsoft Kerberos, conditional access, MFA, Entra ID Governance, Entra roles, Keycloak guides, PingFederate, RFC 6749, and RFC 7636. The Entra catalog URL may redirect to the current "what is Microsoft Entra" article. The Ping product site redirects to a regional page; lessons cite the PingFederate docs page that returned 200. Durations stay `unknown` when oEmbed does not provide a runtime. No client secrets, tenant steps, or exploit procedures are in the lessons.

## Week 4 project is still Project 2

Week 4's curriculum project is `p2`, the same track as Week 3. Week 4 milestones were appended. Week 3 milestones were left in place. The full guide was not written, because that task also asks for architecture, setup, and tests at the depth of Project 1.

No "visual design standards" section was in this file on `main` at `41c9d27`. Week 4 therefore uses the existing visual component configs only. `visuals.js` and CSS were not modified.

Search performance landed in `b933087` while this branch was open. The index is built from each loaded lesson's summary, sections, terms, flashcards, and interview questions. Week 4 JSON is picked up with no `app.js` edit. The service worker version is `ca-2026-11-28-5` because `main` had already used `ca-2026-11-28-4`. Precache includes every path from both sides.

IBM's QRadar documentation URL returns HTTP 403 to the link checker. The lessons cite `https://www.ibm.com/products/qradar-siem`, which returned 200, and they do not invent console steps.

## Week 3 project is Project 2

`content/curriculum.json` sets week 3 `project` to `p2`, not `p1`. Project 1 was left as it was after Week 2. Week 3 milestones were added to the Project 2 outline only. The full Project 2 guide, including GCP, stays a later task (T402) because it also depends on Week 4.

## Search input lag

Typing in the search box called `route()` on every `input` event. `route()` assigned `app.innerHTML` for the whole view, including a new `#sq`. `wire()` then focused that new node and moved the caret to the end with `setSelectionRange`. The field flickered, and an edit in the middle of the query jumped to the end. `main > *` also replays a 250ms fade on each new child, so the replacement read as a lag after each key. The same path rebuilt the search set on every key: it walked every lesson, stripped section HTML, `JSON.stringify`'d outlines, stripped library HTML, and rebuilt the interview list. It did not refetch lesson JSON. `load()` already fetches each lesson file once.

Measured in Chrome before the fix, on the Week 3 tree (19 lesson files), iPhone 390×844 and desktop 1280×900, while typing `password` and then inserting one character at index 4:

| | iPhone | Desktop |
|---|---|---|
| Input node replaced | 9/9 keystrokes | 9/9 keystrokes |
| Caret after a mid-word insert | stuck at the end (9, not 5) | stuck at the end (9, not 5) |
| Time from input to the `#app` mutation | median 2.4ms, max 7.1ms | median 2.2ms, max 4.9ms |
| Lesson JSON requests during typing | 0 (19 at load) | 0 (19 at load) |
| Long tasks over 50ms | none | none |

The visible hitch was the node swap and the fade, not a multi-frame script stall.

After the fix, same browser and viewports, typing `password` then inserting at index 4:

| | iPhone | Desktop |
|---|---|---|
| Input node replaced | 0 | 0 |
| Caret after the insert | 5, in `passXword` | 5, in `passXword` |
| Keystroke handler | median 0.1ms | median 0.1ms |
| Results paint | 0.2ms | 0.3ms |
| 5× index (3,560 rows) query median | 0.4ms | 0.5ms |
| Lesson JSON requests during typing | 0 | 0 |
| `password spraying` results | 7 | 7 |

The fix keeps one input node. A lowercase haystack is built once, on first focus or idle, from curriculum entries, lesson titles, tags, summaries, terms, and resource titles, plus the other short catalog fields (videos, labs, library tags, interview prompts, flashcard fronts). Section HTML is stripped only inside that build, then clipped. The cache key is a fingerprint of ids, titles, tags, resource ids, and summaries, and it is dropped when that fingerprint changes. Keystrokes only update the hash and schedule a results paint (100ms, then a frame). The results list is a keyed `DocumentFragment` update of `#sresults`. IME composition does not paint until `compositionend`.

## Links

Only URLs that returned a real page, or YouTube IDs that oEmbed resolved, were added. Runtimes are recorded only when a primary page stated them. `unknown` is used otherwise, instead of a guessed length. LinkedIn Learning courses were added only when the course URL returned the course title. The one confirmed course was already in `content/videos.json`.
