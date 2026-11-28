# Cyber Academy

A free, offline-capable cybersecurity learning app (PWA) - 13-week, 12-module curriculum from SOC/SIEM to DevSecOps, with interactive visuals, labs, projects, quizzes, flashcards and interview prep.

**Live:** GitHub Pages is built and deployed from `main`, but this account's user site has the custom domain `tejaparwatha.me`. GitHub therefore redirects `t3ja-parw4tha.github.io/cyber-academy/` to `tejaparwatha.me/cyber-academy/`, and that domain's DNS points to another host, so the public URL does not serve the app yet. See ROADMAP.md, Hosting. Do not change that custom domain from this repo.

## Status (Phase 1)
- All 13 weeks / 78 lessons navigable (stable IDs `w01-d1`..`w13-d6`), plus bonus `w07-b1`. **Weeks 1 and 2 (12 lessons) and the bonus DDoS lesson are complete**; the other 66 daily lessons are outlines labeled "Outline - full lesson pending". Counts and the 7+72 versus 78 explanation are in PROGRESS.md and DECISIONS.md.
- Every complete lesson has 5 tabs: Learn, Visualize, Watch, Practice, Interview, plus Quick / Standard / Deep modes.
- Project 1 (SOC lab) is specified through Week 2. P2-P5 are still outlines.
- Verified catalog: 89 YouTube videos, 28 LinkedIn Learning courses, 119 docs/resources (checked with `tools/check_links.mjs`).
- Progress, notes, bookmarks, spaced-repetition flashcards, quiz history and weak-topic tracking are stored **only in your browser** (localStorage). Export/import JSON from Settings.

## Install on iPhone
1. Open the live URL in **Safari**.
2. Tap **Share** -> **Add to Home Screen** -> **Add**.
3. Launch from the home-screen icon (runs full screen). Open a few lessons once while online so they are cached for offline use.
4. Back up progress regularly: Settings -> Export (iOS may clear website data for apps not opened for a long time).

## Run locally
```bash
python3 -m http.server 8000   # then open http://localhost:8000
node tools/validate.mjs
```

## Architecture
Zero-build vanilla JS. JSON content (`content/`, `labs/`, `projects/`) is the source of truth; `app/js/visuals.js` is a config-driven component library (flow, sequence, traffic simulator, timeline, chart, heatmap, attack path, pipeline, layers, compare). See `schema/` and `CONTRIBUTING.md`. Resume work from PROGRESS.md and TASK_QUEUE.md. The handover summary is `docs/handover/`. Older multi-AI task files are historical only: `archive/`.

## Principles
Free resources first; paid items are labeled. Simulated labs are never presented as production experience. No personal data is stored in this repo. Third-party videos are linked, never downloaded or re-hosted.

Cost: $0 (GitHub Pages + free GitHub Actions).
