# Progress

Read this with [TASK_QUEUE.md](TASK_QUEUE.md), [DECISIONS.md](DECISIONS.md), [BLOCKERS.md](BLOCKERS.md), and [docs/handover/SPEC_visual_and_collab_t412u_t413u.md](docs/handover/SPEC_visual_and_collab_t412u_t413u.md). Chat history is not required.

## Lesson counts

Counted from `content/curriculum.json` and `content/lessons/` after Week 10.

| | After Week 8 | After Week 9 | After Week 10 |
|---|---|---|---|
| Curriculum lesson entries | 79 | 79 | 79 |
| Daily lessons `w01-d1`..`w13-d6` | 78, unchanged | 78, unchanged | 78, unchanged |
| Bonus | `w07-b1`, unchanged this week | `w07-b1`, unchanged | `w07-b1`, unchanged |
| Complete lessons | 49 | 55 | 61 |
| Outline lessons | 30 | 24 | 18 |
| Lesson files | 49 | 55 | 61 |
| Review objects | those plus `w08-r` | those plus `w09-r` | those plus `w10-r` |

Complete after Week 10 adds `w10-d1` through `w10-d6`. The 61 complete lessons are the 60 daily lessons in weeks 1-10 plus bonus `w07-b1`.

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
- Week 4 change:
  - Lessons `w04-d1`..`w04-d6` and review `w04-r`.
  - Labs `lab-w04-d1`..`lab-w04-d6` and synthetic `labs/datasets/gcp-week4.json`.
  - Project 2 Week 4 milestones. The full guide was not written. `visuals.js`, CSS, and `app.js` were not edited.
- Week 5 change:
  - Lessons `w05-d1`..`w05-d6` and review `w05-r`.
  - Labs `lab-w05-d1`..`lab-w05-d6` and synthetic `labs/datasets/identity-week5.json`.
  - Project 3 Week 5 milestones only. The full guide was not written. `visuals.js`, CSS, and `app.js` were not edited.
- Week 6 change (this branch):
  - Lessons `w06-d1`..`w06-d6` and review `w06-r`.
  - Labs `lab-w06-d1`..`lab-w06-d6` and synthetic `labs/datasets/pam-week6.json`.
  - Project 3 Week 6 milestones only. The full guide was not written. `visuals.js`, CSS, and `app.js` were not edited.

## Current work

Week 10 (data protection) is implemented on this branch: six daily lessons, the review, labs, synthetic `data-week10.json`, and Project 4 Week 10 milestones. Week 7, Week 8, and Week 9 milestones on that outline were left in place. `app/js/visuals.js` and `app/css/app.css` were not edited. `app.js` now checks for a service-worker update on load and when the page becomes visible. The full project guides and Week 11 were not started.

EPSS values in the dataset were read from `https://api.first.org/data/v1/epss` on 2026-12-01. KEV `dateAdded` values were read from the CISA catalog dated 2026-11-30. The lessons tell the reader those figures move.

## Offline load errors

A live check reported six `net::ERR_FAILED` console errors on https://cyber-academy-4t1.pages.dev/, likely while offline. An offline reload of that site in this environment still reached `body.ready` and did not surface page-level failures, because the worker caught the network error and used the cache. Complete lesson JSON files were already precached. Two referenced files were not: `icons/icon-maskable-512.png` (in the manifest) and `/favicon.ico` (the browser requests it; the live host was returning the HTML page for that path). The worker also called `fetch` for every JSON file even when offline, and Chrome logs that failed attempt. The worker now skips `fetch` when `navigator.onLine` is false and answers from cache.

## Dependencies

- The full Project 2 guide can start from the Week 3 and Week 4 milestones already on the outline. It should not invent a live cloud tenant.
- The full Project 3 guide can start from the Week 5 and Week 6 milestones already on the outline. It should stay a labeled simulation.
- Week 7 can start from the Week 7 outlines. Do not rewrite bonus `w07-b1`.
- Do not change DNS or the GitHub Pages custom domain. Learners use https://cyber-academy-4t1.pages.dev/.

## Validation (Week 6, 2026-12-01)

- `node tools/validate.mjs`: passed. 37 complete, 42 outline. 136 YouTube videos, 28 LinkedIn Learning courses, 168 resources, 79 labs.
- `node tools/check_links.mjs`: 357 ok, 5 blocked with HTTP 403, 0 dead, of 362 URLs. The 403s are pre-existing (`splunk-free-courses`, `qradar-docs`, `iso27001`, `cmmc`, and one Week 1 outline URL). New Week 6 docs returned 200.
- `node tests/smoke.mjs` at iPhone 390×844 and desktop 1280×900: **1379/1379 passed** after the rebase onto `b91ae3d`. That includes the search and perf checks, the Week 6 lesson checks, and visual QA for Weeks 1-6 plus `w07-b1` (overflow, 14px type, expand, step explanation, and flow direction). The outline check opens `w07-d1`. Service worker is `ca-2026-11-28-10`.

## Validation (Week 5, 2026-12-01)

- `node tools/validate.mjs`: passed. 31 complete, 48 outline. 130 YouTube videos, 28 LinkedIn Learning courses, 161 resources, 79 labs.
- `node tools/check_links.mjs`: 345 ok, 4 blocked with HTTP 403, 0 dead, of 349 URLs. The 403s are pre-existing (`splunk-free-courses`, `qradar-docs`, `iso27001`, `cmmc`). New Week 5 docs returned 200.
- `node tests/smoke.mjs` at iPhone 390×844 and desktop 1280×900: **92/92 passed**. That is the 89 checks from Week 4's rebased suite, two Week 5 lesson checks (`w05-d1` sections, `w05-d6` assessment), and one check that `Kerberos` hits `w05-d1`. The outline check now opens `w06-d1`. Perf checks still pass. Service worker is `ca-2026-11-28-7`.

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

Visual QA checklist (Weeks 1-6 and `w07-b1`, both viewports): no horizontal overflow unless the element is inside an intentional scroller; computed font-size at least 14px on visual text; Expand opens and closes; selecting a step updates the explanation panel. Phone flows stack and desktop flows run across. Sizes, spacing, and the 720px breakpoint are in DECISIONS.md.

## Week 4 link verification

New YouTube ids were confirmed with oEmbed on 2026-11-28 (Google Cloud Tech, Google Cloud, Google Cloud Events, Mandiant and Google Cloud Security, IBM, IBM Technology, IBM Product Hub). Runtime is `unknown` where oEmbed does not return it. Re-checked catalog videos used here: `j8kvBQrjOjs`, `w0qveWm3VnE`, `8vh-27XDvFg`, `C5bYHCjF4qI`, `wiQ8U5mFncw`, `zWWkRGtgEbs`.

Docs that returned HTTP 200, often after a redirect onto `docs.cloud.google.com`: resource hierarchy, IAM inheritance, service accounts, Cloud Audit Logs, data-access configuration, audit best practices, UDM field list, UDM usage, YARA-L 2.0 examples, Elastic Stack, Elasticsearch index basics, Logstash reference. IBM QRadar product page returned 200. `https://www.ibm.com/docs/en/qsip` returned 403 and was not cited by the new lessons.

LinkedIn Learning course "Google Cloud Security for Beginners: Tools and Services" returned HTTP 200 and that title.

## Week 5 link verification

YouTube titles and channels for new Week 5 ids were confirmed with oEmbed on 2026-12-01 (`otxp_KIqU4Y` Microsoft Mechanics, `ffMAw2IVO7A` Microsoft Azure, `iBF7yIz3jck` and `ke5PVxrag0Q` Ping Identity TV). Runtime is `unknown` because oEmbed does not return it. Re-checked catalog videos used by the lessons: `OfXJlmuoc20` (Connected Cookie), `UP2kzp14WA0` (John Savill), `0qZzcK1mHwA` (Microsoft Mechanics), `t18YB3xDfXI` (OktaDev), `5KChrGWFcpk` (ByteMonk), `c0r1Rlv3E2Q` (Okta).

Docs that returned HTTP 200: Active Directory overview (existing `adds`), Kerberos authentication overview, Entra ID (catalog URL may redirect), conditional access, MFA, Entra ID Governance, Entra roles, Okta developer and OAuth/OIDC docs, oauth.net, OpenID Connect how-it-works, Keycloak guides, PingFederate, RFC 6749, RFC 7636. LinkedIn Learning, HTTP 200 and course title: IAM Fundamentals with Okta; Introduction to Identity and Access Management.

## Week 6 link verification

YouTube titles and channels for new Week 6 ids were confirmed with oEmbed on 2026-12-01: `ZfapPBwteBE` and `81rnazsINB4` (Microsoft Mechanics), `f-0K7mRUPpQ` (Microsoft Azure), `DYpQVADvdcs` (SailPoint), `L1XtK7U9G2o` (Saviynt), `Kse--c4WfdE` (Saviynt University). Runtime is `unknown` because oEmbed does not return it. Re-checked catalog videos used by the lessons: `c0751ITCi5g` and `7jU9XXX71p0` (CyberArk). Unofficial explainers already in the catalog were not cited.

Docs that returned HTTP 200: Entra Privileged Identity Management ("What is Privileged Identity Management?"), NIST glossary entries for privileged account, least privilege, and separation of duty, CyberArk docs portal, SailPoint documentation and the certifications overview, Saviynt IGA and segregation-of-duties pages. LinkedIn Learning "Learning Identity Governance" returned HTTP 200 and that title. `docs.saviyntcloud.com` redirected to a sign-in page and was not cited. `www.cyberark.com` redirected away from a stable product page; lessons cite the docs portal.

## Validation (Week 7, 2026-12-01)

- `node tools/validate.mjs`: passed. 43 complete, 36 outline. 136 YouTube videos, 28 LinkedIn Learning courses, 173 resources, 79 labs.
- `node tools/check_links.mjs`: 364 ok, 3 blocked with HTTP 403, 0 dead, of 367 URLs. The 403s are pre-existing (`qradar-docs`, `iso27001`, `cmmc`).
- `node tests/smoke.mjs` on iPhone 390×844 and desktop 1280×900: **1417/1417**. That includes search, perf, the Week 7 learn check, and visual QA for Weeks 1-7 plus `w07-b1`. Service worker is `ca-2026-11-28-12`.

## Week 7 link verification

New docs returned HTTP 200 on 2026-12-01: App-ID overview (title "App-ID Overview"), Fortinet "What Is a Stateful Firewall?", Zscaler "What Is Zero-Trust Network Access (ZTNA)?", Netskope CASB and SASE pages, and RFC 1035. LinkedIn Learning "Firewall Administration Essential Training" returned HTTP 200 and that title. Re-checked catalog videos: `jVGRHuxHZx0` (Zscaler Inc.), `z503nLsfe5s` (IBM Technology), `5sFu3JUMwvA` and `kjs3KZtFeTM` (Cloudflare). Unofficial firewall tutorials already in the catalog were not cited. No Palo Alto Networks channel video was found that oEmbed confirmed, so the Palo Alto lesson cites the App-ID page and the verified firewall course.

## Validation (Week 8, 2026-12-01)

- `node tools/validate.mjs`: passed. 49 complete, 30 outline. 136 YouTube videos, 28 LinkedIn Learning courses, 173 resources, 79 labs.
- `node tools/check_links.mjs`: 363 ok, 4 blocked with HTTP 403, 0 dead, of 367 URLs. The 403s are pre-existing (`splunk-free-courses`, `qradar-docs`, `iso27001`, `cmmc`).
- `node tests/smoke.mjs` on iPhone 390×844 and desktop 1280×900: **1419/1419**, including search, perf, the Week 8 learn check, and visual QA for Weeks 1-8 plus `w07-b1`. Service worker is `ca-2026-11-28-14` because `main` was `ca-2026-11-28-12` and the concurrent visual work was expected to use `ca-2026-11-28-13`.

## Week 8 link verification

Docs that returned HTTP 200 on 2026-12-01: FIRST CVSS, FIRST EPSS, the CISA KEV catalog, Tenable Nessus getting started (title included Nessus 10.12), Nessus Essentials, Rapid7 InsightVM docs, and the Qualys docs host. LinkedIn Learning returned HTTP 200 and the course titles for "Vulnerability Management in Cybersecurity: The Basics" and "Vulnerability Management with Nessus". The CVSS video `2zIQSzf7hQk` re-checked with oEmbed as Mike Chapple, "CertMike Explains CVSS". Unofficial Nessus tutorials already in the catalog were not cited. No Tenable-channel video id was confirmed.

EPSS on 2026-12-01 from the FIRST API: CVE-2021-44228 0.99999, CVE-2017-0144 0.99230, CVE-2014-0160 0.99999. All three were in the KEV catalog dated 2026-11-30, with dateAdded 2021-12-10, 2022-02-10, and 2022-05-04.

## Validation (Week 9, 2026-12-01)

- `node tools/validate.mjs`: passed. 55 complete, 24 outline. 136 YouTube videos, 28 LinkedIn Learning courses, 177 resources, 79 labs.
- `node tools/check_links.mjs`: 367 ok, 4 blocked with HTTP 403, 0 dead, of 371 URLs. The 403s are pre-existing (`qradar-docs`, `iso27001`, `cmmc`, and the Week 1 outline Splunk tutorials URL). New Week 9 docs are not in that set.
- `node tests/smoke.mjs` on iPhone 390×844 and desktop 1280×900: **2097/2097**, including search, perf, the Week 9 learn check, visual QA for Weeks 1-9 plus `w07-b1`, and the SPL grid checks from `e7d930e`. That commit's cache is `ca-2026-11-28-15`. This branch's service worker is `ca-2026-11-28-16`.

## Week 9 link verification

Docs that returned HTTP 200 on 2026-12-01: FedRAMP homepage (title "FedRAMP | FedRAMP.gov"), NIST SP 800-53 Rev. 5 publication page, NIST SP 800-37 Rev. 2 publication page, NIST SP 800-171 Rev. 2 publication page, the National Archives CUI page, and `https://docs.servicenow.com/` (title "Docs | ServiceNow"). ISO's YouTube video `jPA6gbsT2IQ` re-checked with oEmbed as ISO, "What is ISO/IEC 27001? Guide to Information Security Management Systems". `d8Z1RyhmRXg` re-checked as Mike Chapple, "CertMike Explains NIST Risk Management Framework". LinkedIn Learning returned HTTP 200 and the titles "ISO 27001:2022-Compliant Cybersecurity: Getting Started" and "Cybersecurity Foundations: Governance, Risk, and Compliance (GRC)".

`https://www.iso.org/standard/27001` and `https://dodcio.defense.gov/cmmc/` returned HTTP 403, so the lessons do not quote Annex A or list CMMC levels. `https://www.fedramp.gov/rev5/` returned a script that only redirects, so it is not cited. The ServiceNow product page timed out, so no menu path is described. Unofficial FedRAMP and CMMC videos already in the catalog were not cited.

## Validation (Week 10, 2026-12-01)

- `node tools/validate.mjs`: passed. 61 complete, 18 outline. 137 YouTube videos, 28 LinkedIn Learning courses, 181 resources, 79 labs.
- `node tools/check_links.mjs`: 371 ok, 5 blocked with HTTP 403, 0 dead, of 376 URLs. The 403s are pre-existing (`splunk-free-courses`, `qradar-docs`, `iso27001`, `cmmc`, and the Week 1 outline Splunk tutorials URL).
- `node tests/smoke.mjs` on iPhone 390×844 and desktop 1280×900: **2325/2325**, including search, perf, the Week 10 learn check, visual QA for Weeks 1-10 plus `w07-b1`, the SPL grid checks, and a check that a new service worker takes control and the page reloads onto that version. Service worker is `ca-2026-11-28-17`, one above main's `ca-2026-11-28-16`.

## Week 10 link verification

Docs that returned HTTP 200 on 2026-12-01: Purview overview ("Learn about Microsoft Purview"), sensitivity labels, data loss prevention, retention policies and labels, eDiscovery (`/purview/edisc`, "Learn about eDiscovery"), Insider Risk Management, and "Design a data loss prevention policy". The DLP page says to deploy in simulation mode and evaluate impact before a more restrictive mode, and that analysis is not a simple text scan. The retention page says an eDiscovery hold cannot be permanently deleted by a retention policy. The older holds article limits its steps to 21Vianet, so it is not used as a procedure. `Ynkfu8OF0wQ` oEmbed resolved as Microsoft Mechanics, "Manage Data Risks from Employee Insiders with Microsoft Purview". LinkedIn Learning returned HTTP 200 and the title "Complete Guide to Microsoft Purview". The Davyn Limited demos already in the catalog were oEmbed-confirmed and are not used as console steps. No real card number is in the dataset.

## Next executable assignment

The full Project 2 guide (T402) remains the next open item. Week 11 is the following curriculum week. Do not start either in the Week 10 pull request.
