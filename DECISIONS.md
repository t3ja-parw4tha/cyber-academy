# Decisions

## Visual design standards

These rules live in the renderer (`app/js/visuals.js` and the visuals section of `app/css/app.css`). Lesson JSON stays config. Do not hand-tune pixel sizes per lesson.

| | Standard |
|---|---|
| Body copy inside a visual | 16px, line-height 1.5 |
| Labels, axis text, step numbers, tags, hints | at least 14px, line-height about 1.4 |
| Code and SPL commands | 15px monospace, in a chip when the command is the step itself |
| Card padding | 14–16px |
| Gap between stacked steps | about 8–10px, plus a connector |
| Gap beside a horizontal connector | 16px |
| Narrow layout | container width under 720px, which covers a 390px phone. Flows and chains stack. Connectors point down. |
| Wide layout | 720px and up. Chains are a CSS grid of equal column tracks with a 20px row gap. A → arrow sits only between two cards on the same row. Between rows, a full-width line says which step the next row starts at, for example "↩ continues at step 3". Cards in a row share a height and a width. |
| Explanation | a panel under the diagram. Tap, hover, Enter, or arrow keys select a step. |
| Expand | every visual. Native dialog, Close button, Escape, focus trap, safe-area padding. |
| Motion | `prefers-reduced-motion` drops packet animation and timed playback. The DDoS canvas still draws, at a lower spawn rate, and pauses when off screen or the tab is hidden. It sizes its bitmap with `devicePixelRatio` capped at 2. |
| Scroll | only when labels cannot wrap (a wide chart or an ASCII sketch). The scroller is `scroll-behavior: smooth` and shows a "Swipe sideways" hint. |
| Contrast | text uses `--text` on `--panel`, `--panel2`, or `--bg`. Muted text uses `--muted` (about 5:1 on light, higher on dark). Selected steps use `--accent2` with `--text`, not white text on the light dark-theme accent. Step numbers use `--accent2` with a `--text` numeral. Heatmap badges use white on the light-theme accent and near-black on the dark-theme accent. |

An SPL pipeline is a `flow` whose title contains the word "SPL", or whose config sets `layout` or `variant` to `"spl"`, or whose every node label contains `=` or `|`. The label is the command. `sub` is the plain-language line. `detail` is the longer note in the panel. Other flows are redrawn from the edges, not from the old x,y boxes, so a phone does not shrink the type. Labeling quizzes still use `flowSVG` and the authored coordinates.

Future lessons should keep a diagram to about 10 nodes, put the teaching sentence in `teaches`, and put the words a learner should read in `label`, `sub`, and `detail`. They do not need a custom width for phones.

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

## Week 6 stays on Project 3

Week 6's curriculum project is `p3`, the same identity track as Week 5. Six Week 6 milestones were appended. Week 5 milestones were left in place. Status stays `outline` because the full guide is a separate task (T403) that also asks for setup and tests. This branch rebased onto `b91ae3d`, where the visual standards above already live in the renderer. Week 6 diagrams stay config: short labels, a `detail` or `note` on each step, and no per-lesson pixel sizes. `visuals.js` and CSS were not edited here. The cache name is `ca-2026-11-28-10`, above main's `ca-2026-11-28-8`. Precache keeps every path from both sides.

Week 6 lessons are paper designs. They do not include product console steps, passwords, or ways to extract a vault secret or hide a session. The incident lesson is a tabletop: preserve the session record, end the session, then rotate. `www.cyberark.com` redirected away from a stable product page, so the lessons cite `docs.cyberark.com`, which returned 200 at the docs portal. Saviynt's cloud docs host redirected to a sign-in page and was not cited. The public SoD and IGA pages returned 200.

## Week 5 project is Project 3

Week 5's curriculum project is `p3` (identity and privileged access), not Project 1 or Project 2. Six Week 5 milestones were added to the Project 3 outline. Status stays `outline` because the full guide also needs Week 6. Project 1 and Project 2 milestones were not edited. The Week 5 lesson commit did not edit `visuals.js` or CSS. It rebased onto `main` at `ace2bca` (`ca-2026-11-28-5`) and set the cache name to `ca-2026-11-28-7`. The visual readability pass, rebased after that, does edit `visuals.js` and CSS and uses `ca-2026-11-28-8`.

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

## Week 9 cites the pages that opened

Week 9's curriculum project is `p4`, the same enterprise-assessment outline as Weeks 7 and 8. Six Week 9 milestones were appended. Earlier milestones were left in place. Status stays `outline` because the full guide is a separate task (T404) that also needs Week 10.

`https://www.iso.org/standard/27001` and `https://dodcio.defense.gov/cmmc/` returned HTTP 403 on 2026-12-01. The lessons do not quote Annex A or list CMMC levels. ISO 27001 is taught from ISO's own YouTube video `jPA6gbsT2IQ`, which oEmbed resolved. CUI is taught from the National Archives page and NIST SP 800-171, both HTTP 200. FedRAMP is the homepage only; `/rev5/` was a redirect script. ServiceNow is `https://docs.servicenow.com/`, which returned 200. The product page timed out, so no console clicks are described. The worksheet is not a certification, an authorization, or a CMMC score.

`visuals.js` and CSS were not edited on this branch. The rebase onto the SPL grid (`e7d930e`, cache `ca-2026-11-28-15`) keeps that renderer. This branch's cache name is `ca-2026-11-28-16`. Precache keeps every path from both sides, including the Week 9 lessons and `grc-week9.json`.

## Week 10 stays on paper, and installed apps reload once

Week 10's curriculum project is still `p4`. Six milestones were appended. Earlier milestones stay. Status stays `outline` because the full guide is T404. The DLP page's name for the first deployment is simulation mode. The worksheet's whole-token rule is not described as Purview's matcher. The marker `LAB-TEST-0000` is fictional. No tenant is required.

An installed PWA was keeping an old service worker, so the SPL grid did not replace the previous SVG. `app.js` keeps the registration, calls `reg.update()` on load and when the document becomes visible, at most once a minute, and reloads once on `controllerchange`. The first install, when there was no controller, does not reload. Navigations, `index.html`, and the app JS and CSS are network-first while online and use the cache offline. The cache name is `ca-2026-11-28-17`, one above main's `ca-2026-11-28-16`. `visuals.js` and CSS were not edited.
