# Progress

Read this with [TASK_QUEUE.md](TASK_QUEUE.md), [DECISIONS.md](DECISIONS.md), [BLOCKERS.md](BLOCKERS.md), and [docs/handover/SPEC_visual_and_collab_t412u_t413u.md](docs/handover/SPEC_visual_and_collab_t412u_t413u.md). Chat history is not required.

## Lesson counts

Counted from `content/curriculum.json` and `content/lessons/` after Week 3.

| | After Week 3 (`41c9d27`) | After Week 4 |
|---|---|---|
| Curriculum lesson entries | 79 | 79 |
| Daily lessons `w01-d1`..`w13-d6` | 78, no gaps, no duplicates | 78, unchanged |
| Bonus | `w07-b1` | `w07-b1` |
| Complete lessons | 19 | 25 |
| Outline lessons | 60 | 54 |
| Lesson files | 19 | 25 |
| Review objects | through `w03-r` | those plus `w04-r` |

Complete after Week 4 adds `w04-d1`, `w04-d2`, `w04-d3`, `w04-d4`, `w04-d5`, `w04-d6`.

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
- Week 4 change (this branch):
  - Lessons `w04-d1`..`w04-d6` and review `w04-r`.
  - Labs `lab-w04-d1`..`lab-w04-d6` and synthetic `labs/datasets/gcp-week4.json`.
  - Project 2 Week 4 milestones. The full guide was not written. `visuals.js`, CSS, and `app.js` were not edited.

## Current work

Week 4 (GCP and SIEM) is implemented on this branch: lessons, review, labs, synthetic `gcp-week4.json`, and Project 2 Week 4 milestones. `app/js/visuals.js`, `app/css/app.css`, and the search code in `app.js` were not edited. No visual-design-standards entry was in `DECISIONS.md` on `main` at `41c9d27`, and none had landed when this branch was last fetched. The full Project 2 guide and Week 5 were not started.

## Dependencies

- The full Project 2 guide can start from the Week 3 and Week 4 milestones already on the outline. It should not invent a live cloud tenant.
- Week 5 can start after that, from the Week 5 outlines and `lab-w05-*`.
- Do not change DNS or the GitHub Pages custom domain. Learners use https://cyber-academy-4t1.pages.dev/.

## Validation (Week 4, 2026-11-28)

- `node tools/validate.mjs`: passed. 25 complete, 54 outline. 126 YouTube videos, 28 LinkedIn Learning courses, 152 resources, 79 labs.
- `node tools/check_links.mjs`: 331 ok, 6 blocked with HTTP 403, 0 dead, of 337 URLs. The 403s are pre-existing (Splunk, `qradar-docs`, ISO, CMMC, one Week 1 outline URL). New Week 4 docs returned 200, including the QRadar product page used instead of the blocked docs host.
- Rebased onto `b933087` (search index). `node tests/smoke.mjs` at iPhone 390×844 and desktop: **89/89 passed**. That is the 86 checks from `main`, the two Week 4 lesson checks, and one check that `service account` hits `w04-d1` in the new index. Service worker is `ca-2026-11-28-5`.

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

Standard QA before merge is `node tools/validate.mjs`, `node tools/check_links.mjs`, and `node tests/smoke.mjs` (iPhone 390×844 and desktop 1280×900). Smoke includes search responsiveness: the input keeps focus, value, and caret while typing, the input node is not replaced, lesson JSON is not fetched again per keystroke, keystroke work stays under the long-task budget, and route changes stay responsive. Those checks run in CI on every pull request (`.github/workflows/validate.yml`). Week 4 lessons are picked up by that index from their JSON (sections, terms, flashcards, interview questions). No `app.js` edit was required.

## Week 4 link verification

New YouTube ids were confirmed with oEmbed on 2026-11-28 (Google Cloud Tech, Google Cloud, Google Cloud Events, Mandiant and Google Cloud Security, IBM, IBM Technology, IBM Product Hub). Runtime is `unknown` where oEmbed does not return it. Re-checked catalog videos used here: `j8kvBQrjOjs`, `w0qveWm3VnE`, `8vh-27XDvFg`, `C5bYHCjF4qI`, `wiQ8U5mFncw`, `zWWkRGtgEbs`.

Docs that returned HTTP 200, often after a redirect onto `docs.cloud.google.com`: resource hierarchy, IAM inheritance, service accounts, Cloud Audit Logs, data-access configuration, audit best practices, UDM field list, UDM usage, YARA-L 2.0 examples, Elastic Stack, Elasticsearch index basics, Logstash reference. IBM QRadar product page returned 200. `https://www.ibm.com/docs/en/qsip` returned 403 and was not cited by the new lessons.

LinkedIn Learning course "Google Cloud Security for Beginners: Tools and Services" returned HTTP 200 and that title.

## Next executable assignment

The full Project 2 guide (T402), using the Week 3 and Week 4 milestones already recorded. Week 5 is the following curriculum week. Do not start either in the Week 4 pull request.
