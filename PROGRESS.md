# Progress

Read this with [TASK_QUEUE.md](TASK_QUEUE.md), [DECISIONS.md](DECISIONS.md), [BLOCKERS.md](BLOCKERS.md), and [docs/handover/SPEC_visual_and_collab_t412u_t413u.md](docs/handover/SPEC_visual_and_collab_t412u_t413u.md). Chat history is not required.

## Lesson counts

Counted from `content/curriculum.json` and `content/lessons/` after Week 3.

| | After Week 2 (`d040d7e`) | After Week 3 |
|---|---|---|
| Curriculum lesson entries | 79 | 79 |
| Daily lessons `w01-d1`..`w13-d6` | 78, no gaps, no duplicates | 78, unchanged |
| Bonus | `w07-b1` | `w07-b1` |
| Complete lessons | 13 | 19 |
| Outline lessons | 66 | 60 |
| Lesson files | 13 | 19 |
| Review objects | `w01-r`, `w02-r` | those plus `w03-r` |

Complete after Week 3 adds `w03-d1`, `w03-d2`, `w03-d3`, `w03-d4`, `w03-d5`, `w03-d6`.

Earlier snapshot, before Week 2: 7 complete (`w01-d1`..`w01-d6` and `w07-b1`) and 72 outlines. 7 + 72 = 79 because the bonus is not one of the 78 daily slots. See [DECISIONS.md](DECISIONS.md).

**Live app:** https://cyber-academy-4t1.pages.dev/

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
- Week 3 change (this branch):
  - Lessons `w03-d1`..`w03-d6` and review `w03-r`.
  - Labs `lab-w03-d1`..`lab-w03-d6` and synthetic `labs/datasets/aws-week3.json`.
  - Project 2 Week 3 milestones only. Project 1 was not edited. Curriculum week 3 points at `p2`, not `p1`.
  - Service worker `ca-2026-11-28-3`.

## Current work

Week 3 (AWS security) is implemented on this branch: lessons, review, labs, synthetic `aws-week3.json`, and Project 2 Week 3 milestones. Project 1 was not changed. The full Project 2 guide is still later. Week 4 has not been started.

## Dependencies

- Week 4 can start from the Week 4 outlines, a Week 3 lesson as a format example, and `lab-w04-*`. It does not depend on an external researcher.
- The full Project 2 guide waits until Week 4 lessons exist. Week 3 only added milestones on the Project 2 outline.
- Do not change DNS or the GitHub Pages custom domain. Learners use https://cyber-academy-4t1.pages.dev/.

## Validation (Week 3, 2026-11-28)

- `node tools/validate.mjs`: passed. 19 complete, 60 outline. 115 YouTube videos, 28 LinkedIn Learning courses, 139 resources, 79 labs.
- `node --check` on `app/js/app.js` and `sw.js`: passed.
- `node tools/check_links.mjs`: 307 ok, 6 blocked with HTTP 403, 0 dead, of 313 URLs. The 403s are pre-existing catalog and Week 1 outline URLs (Splunk, IBM QRadar docs, ISO, CMMC), not new Week 3 links.
- `node tests/smoke.mjs` against `http://127.0.0.1:8765/` with system Chrome, iPhone 390x844 and desktop 1280x900: **66/66 passed**. Two Week 3 checks were added (learn sections on `w03-d1`, attack-path render on `w03-d5`). Week 2's result on `main` was 64/64.

Week 2 validation (still true of `d040d7e`): validate passed at 13 complete / 66 outline; smoke 64/64; link check 290 ok, 0 dead.

## Link verification for Week 2

YouTube titles and channels were confirmed with oEmbed on 2026-11-28. oEmbed does not return runtime. Player metadata was blocked, so `duration` is `unknown` except where a primary page stated it:

- `0D9TkGjeJwM` 54:14 and `2EUxOc_LNd8` 59:36, from the Microsoft Learn advanced-hunting expert-training page (episode titles match).
- `umhUNzMqZto` 14:55, from the YouTube page length.

New docs (HTTP 200 on 2026-11-28, final URL after redirects): DeviceProcessEvents, Defender device response, XDR incidents, advanced hunting KQL, advanced hunting training, Defender for Endpoint overview, Apple device management (`intro-to-device-management-depc0aadd3fe`), FileVault, ATT&CK T1562.001, CISA cybersecurity best practices. Existing catalog entries reused after the same check: CrowdStrike EDR explainer, Defender XDR overview, advanced hunting overview, Jamf Learning Hub, Sysmon, NIST SP 800-61r3, T1059.001, event 4688, MITRE ATT&CK home.

LinkedIn Learning: `https://www.linkedin.com/learning/cybersecurity-foundations-incident-response` returned HTTP 200 and the title "Cybersecurity Foundations: Incident Response Online Class | LinkedIn Learning, formerly Lynda.com". Guessed Defender and endpoint course slugs returned 404 and were not added. One CISA news URL returned 404 and was not used.

## Week 3 link verification

YouTube titles and channels for the new Week 3 ids were confirmed with oEmbed on 2026-11-28. Runtime is `unknown` because oEmbed does not return it. Re-checked catalog videos used by the lessons: `9Pk2J_5qnlk` (AWS Developers), `_ZCTvmaPgao` (Be A Better Dev), `CXbdsp9ThvM` (Tiny Technical Tutorials), `eq3_H-aiHhk` (AWS Developers).

New docs returned HTTP 200: IAM policy evaluation, IAM policies, IAM best practices, CloudTrail record contents, GuardDuty findings, GuardDuty IAM finding types, GuardDuty best practices, ASFF (`securityhub-findings-format.html`), Security Hub standards, VPC security best practices. The finding type `UnauthorizedAccess:IAMUser/ConsoleLoginSuccess` is quoted from the IAM finding-types page.

LinkedIn Learning, HTTP 200 and course title: AWS Administration: Security Fundamentals; Introduction to AWS Threat Detection; Complete Guide to AWS Security and Compliance Management (the catalog URL `.../aws-security-and-compliance` redirects to `.../complete-guide-to-aws-security-and-compliance-management`).

https://cyber-academy-4t1.pages.dev/ returned HTTP 200 and the title Cyber Academy.

## QA

Standard QA before merge is `node tools/validate.mjs`, `node tools/check_links.mjs`, and `node tests/smoke.mjs` (iPhone 390×844 and desktop 1280×900). Smoke includes search responsiveness: the input keeps focus, value, and caret while typing, the input node is not replaced, lesson JSON is not fetched again per keystroke, keystroke work stays under the long-task budget, and route changes stay responsive. Those checks run in CI on every pull request (`.github/workflows/validate.yml`).

## Next executable assignment

Week 4, GCP and SIEM: `w04-d1` through `w04-d6`, review `w04-r`, and the Week 4 labs. Do not start it in the Week 3 pull request. Details are the first open item in TASK_QUEUE.md.
