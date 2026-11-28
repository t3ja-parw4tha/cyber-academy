# Progress

Read this with [TASK_QUEUE.md](TASK_QUEUE.md), [DECISIONS.md](DECISIONS.md), [BLOCKERS.md](BLOCKERS.md), and [docs/handover/SPEC_visual_and_collab_t412u_t413u.md](docs/handover/SPEC_visual_and_collab_t412u_t413u.md). Chat history is not required.

## Lesson counts

Counted from `content/curriculum.json` and `content/lessons/`.

| | Before this change (commit `09e903a`) | After this change |
|---|---|---|
| Curriculum lesson entries | 79 | 79 |
| Daily lessons `w01-d1`..`w13-d6` | 78, no gaps, no duplicate IDs | 78, unchanged |
| Bonus lessons | `w07-b1` only | `w07-b1` only |
| `legacyId` | 1..78, each once. `w07-b1` has `legacyId: null` | unchanged |
| Complete lessons | 7 | 13 |
| Outline lessons | 72 | 66 |
| Lesson files on disk | 7 | 13 |
| Review objects in `reviews` | `w01-r` only | `w01-r`, `w02-r` |

Complete before: `w01-d1`, `w01-d2`, `w01-d3`, `w01-d4`, `w01-d5`, `w01-d6`, `w07-b1`.

Complete after, adding Week 2: `w02-d1`, `w02-d2`, `w02-d3`, `w02-d4`, `w02-d5`, `w02-d6`.

The handover line "7 complete + 72 outlines" sums to 79, not 78. That is not a missing or duplicate daily ID. The 78 are the daily slots (13 weeks x 6). The seventh complete lesson is the bonus `w07-b1`, which sits outside those 78. 7 + 72 = 79 entries. See [DECISIONS.md](DECISIONS.md).

## Completed work

- Phase 1 on `main`: app shell, schema, visual library, Week 1, DDoS bonus, catalogs, Project 1 Week 1, PWA, validator, smoke test.
- Handover commit `09e903a`: `docs/handover/SPEC_visual_and_collab_t412u_t413u.md` only. No new lessons.
- This change:
  - Week 2 lessons `w02-d1`..`w02-d6` (CrowdStrike Falcon, Defender XDR, Jamf, endpoint triage, containment, SOC milestone), each with beginner / intermediate / advanced sections, quick 15 / standard 45 / deep 90-110 modes, visuals, assessments (including diagram, order, label, chart, and spot-path), flashcards, and interview items.
  - Week 2 review `w02-r`.
  - Labs `lab-w02-d1`..`lab-w02-d6` and synthetic `labs/datasets/endpoint-week2.csv` (RFC 5737 addresses, fictional users `jordan`, `it_deploy`, `riley`).
  - Project 1 Week 2 milestones.
  - Spaced repetition scheduling and per-lesson progress in `app/js/store.js` (existing `cyber-academy-v2` card fields kept).
  - Service worker `ca-2026-11-28-2` precaches the six new lessons and the CSV.
  - `.collab/` and `contrib/prompts/` moved to `archive/` with `git mv`. Live queue is TASK_QUEUE.md.

## Current work

Week 2 is implemented on this branch and is the change under review. Nothing else is in progress.

## Dependencies

- Week 3 can start from `content/curriculum.json` week 3 outlines, `templates/lesson.template.json`, `schema/lesson.schema.json`, and a Week 2 file as the second completed example. It does not depend on an external researcher.
- Project 2's full guide should wait until Week 3 and Week 4 lessons exist. Week 3 may add only that week's milestones.
- Do not change DNS, the custom domain, or GitHub Pages settings. See BLOCKERS.md.

## Validation (2026-11-28)

- `node tools/validate.mjs`: passed. 13 complete, 66 outline. 105 YouTube videos, 28 LinkedIn Learning courses, 129 resources, 79 labs.
- `node --check` on `app/js/*.js` and `sw.js`: passed.
- `node tools/check_links.mjs`: 290 ok, 4 blocked with HTTP 403 (pre-existing: `splunk-free-courses`, `qradar-docs`, `iso27001`, `cmmc`), 0 dead, of 294 URLs.
- `node tests/smoke.mjs` against `http://127.0.0.1:8765/` with system Chrome, iPhone 390x844 and desktop 1280x900: **64/64 passed**. The previous suite was 61 checks. Three Week 2 checks were added (learn sections, visuals, practice quiz).

## Link verification for Week 2

YouTube titles and channels were confirmed with oEmbed on 2026-11-28. oEmbed does not return runtime. Player metadata was blocked, so `duration` is `unknown` except where a primary page stated it:

- `0D9TkGjeJwM` 54:14 and `2EUxOc_LNd8` 59:36, from the Microsoft Learn advanced-hunting expert-training page (episode titles match).
- `umhUNzMqZto` 14:55, from the YouTube page length.

New docs (HTTP 200 on 2026-11-28, final URL after redirects): DeviceProcessEvents, Defender device response, XDR incidents, advanced hunting KQL, advanced hunting training, Defender for Endpoint overview, Apple device management (`intro-to-device-management-depc0aadd3fe`), FileVault, ATT&CK T1562.001, CISA cybersecurity best practices. Existing catalog entries reused after the same check: CrowdStrike EDR explainer, Defender XDR overview, advanced hunting overview, Jamf Learning Hub, Sysmon, NIST SP 800-61r3, T1059.001, event 4688, MITRE ATT&CK home.

LinkedIn Learning: `https://www.linkedin.com/learning/cybersecurity-foundations-incident-response` returned HTTP 200 and the title "Cybersecurity Foundations: Incident Response Online Class | LinkedIn Learning, formerly Lynda.com". Guessed Defender and endpoint course slugs returned 404 and were not added. One CISA news URL returned 404 and was not used.

## Next executable assignment

Week 3, AWS security: `w03-d1` through `w03-d6`, review `w03-r`, and the Week 3 labs. Details are the first open item in TASK_QUEUE.md.
