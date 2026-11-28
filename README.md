# Cyber Academy

A free, offline-capable cybersecurity learning app (PWA) - 13-week, 12-module curriculum from SOC/SIEM to DevSecOps, with interactive visuals, labs, projects, quizzes, flashcards and interview prep.

**Live:** GitHub Pages is built and deployed from `main`, but this account's user site has the custom domain `tejaparwatha.me`. GitHub therefore redirects `t3ja-parw4tha.github.io/cyber-academy/` to `tejaparwatha.me/cyber-academy/`, and that domain's DNS points to another host, so the public URL does not serve the app yet. See roadmap.md, Hosting.

## Status (Phase 1)
- All 13 weeks / 78 lessons navigable (stable IDs `w01-d1`..`w13-d6`). **Week 1 (6 lessons) and the bonus DDoS lesson (`w07-b1`) are complete**; the other 72 are outlines clearly labeled "Outline - full lesson pending" with concept, lab, interview question and verified resources.
- Every complete lesson has 5 tabs: Learn, Visualize, Watch, Practice, Interview, plus Quick / Standard / Deep modes.
- Project 1 (SOC lab) fully specified with Week 1 milestones; P2-P5 outlined.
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
Zero-build vanilla JS. JSON content (`content/`, `labs/`, `projects/`) is the source of truth; `app/js/visuals.js` is a config-driven component library (flow, sequence, traffic simulator, timeline, chart, heatmap, attack path, pipeline, layers, compare). See `schema/` and `CONTRIBUTING.md`. Multi-AI collaboration is coordinated through `.collab/tasks/` and `contrib/prompts/`.

## Principles
Free resources first; paid items are labeled. Simulated labs are never presented as production experience. No personal data is stored in this repo. Third-party videos are linked, never downloaded or re-hosted.

Cost: $0 (GitHub Pages + free GitHub Actions).
