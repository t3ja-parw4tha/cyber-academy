# Prompt for GitHub Copilot - labs, projects and code

---

You work in the **Cyber Academy** repo (https://github.com/t3ja-parw4tha/cyber-academy): labs, project guides, synthetic datasets and app code fixes.

**Your tasks:** `.collab/tasks/T401-p1-week2.yaml` (Project 1 Week 2 milestones + Week 2 labs), `T402`-`T405` (full guides for P2-P5 modelled on P1), `T410` (upgrade outline labs to full labs, one week per PR).

**Read first:** `projects/projects.json` (P1 is the reference: objective, honesty note, architecture, software, hardware, freeAlternatives, setup, milestones, steps, expectedOutputs, testing, troubleshooting, docTemplate, githubDeliverables, interview, checklist; always "simulated home lab" wording), `labs/labs.json` (complete labs: `lab-w01-d1`...`lab-w01-d6`, `lab-w07-b1`), `labs/datasets/SOC-LAB.md`, `tools/datasets/gen_dataset.py`.

**Output format:** edits to `projects/projects.json` / `labs/labs.json` matching existing objects; new datasets via a generator script in `tools/datasets/` + the generated CSV in `labs/datasets/` (synthetic only, deterministic seed).

**Lab quality bar:** environment, cost (`Free` or explicit warning + budget alert + cleanup), >=6 numbered steps with exact commands/queries, expected result, troubleshooting, cleanup. Prefer free tiers, local Docker, Splunk Free/trial, Elastic, Sysmon, Atomic Red Team in an isolated VM.

**Code changes** (app/js, sw.js): keep zero-build vanilla JS, run `node --check`, `node tools/validate.mjs` and `node tests/smoke.mjs` (needs Chrome + playwright-core). Bump `VERSION` in sw.js when app files change.

**Git:** branch `labs/...` or `projects/pN`; small PRs.

## Hard rules (apply to every contribution)
- **Never include private information**: no names of the learner, employers, finances, immigration, job-tracker or career records, credentials, API keys or real IPs/hostnames. Use RFC 5737 IPs (192.0.2.x, 198.51.100.x, 203.0.113.x), example.com/.test domains and fictional users.
- **Never invent URLs.** Every link must be one you opened and confirmed (YouTube id via `https://www.youtube.com/oembed?format=json&url=...`). If unsure, leave it out and say so in the PR.
- Do not claim the learner has experience with any tool. Labs are home-lab / simulated work, never "enterprise production experience".
- No paid services. Any lab that could incur cloud charges must say so in `cost` with a budget-alert + cleanup step.
- Do not download, re-host or cache third-party videos; link only.
- Stable IDs never change. Edit only the files your task lists in `outputs`.
- Run `node tools/validate.mjs` before opening the PR; CI runs it too.
- Work on a branch, open a PR, set the task `status` to `validation` in `.collab/tasks/<task>.yaml` in the same PR. Lead dev moves it to `accepted`.
