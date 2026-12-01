# Cyber Academy

A free, offline-capable cybersecurity learning app (PWA) - 13-week, 12-module curriculum from SOC/SIEM to DevSecOps, with interactive visuals, labs, projects, quizzes, flashcards and interview prep.

**Live:** https://cyber-academy-4t1.pages.dev/ (Cloudflare Pages on a `pages.dev` subdomain). Do not change DNS or the GitHub Pages custom domain from this repo. The old `github.io` path still redirects because of that existing domain.

## Status (Phase 1)
- All 13 weeks / 78 lessons navigable (stable IDs `w01-d1`..`w13-d6`), plus bonus `w07-b1`. **Weeks 1-9 (54 lessons) and the bonus DDoS lesson are complete**; the other 24 daily lessons are outlines labeled "Outline - full lesson pending". Counts are in PROGRESS.md.
- Every complete lesson has 5 tabs: Learn, Visualize, Watch, Practice, Interview, plus Quick / Standard / Deep modes.
- Project 1 (SOC lab) is specified through Week 2. Project 2 has Week 3 and Week 4 milestones. Project 3 has Week 5 and Week 6 milestones. Project 4 has Week 7, Week 8, and Week 9 milestones. The full P2, P3, and P4 guides, and P5, are still outlines.
- Verified catalog: checked with `tools/check_links.mjs`. Current totals are in PROGRESS.md.
- Progress, notes, bookmarks, spaced-repetition flashcards, quiz history and weak-topic tracking are stored **only in your browser** (localStorage). Export/import JSON from Settings.

## Install on iPhone
1. Open https://cyber-academy-4t1.pages.dev/ in **Safari**.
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

Cost: $0 (Cloudflare Pages + free GitHub Actions). GitHub Pages settings are left as they are.
