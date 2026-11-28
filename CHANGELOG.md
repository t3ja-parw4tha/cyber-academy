# Changelog

## 2026-11-28

### Added

- Week 2 lessons `w02-d1`..`w02-d6`, review `w02-r`, labs, and synthetic `labs/datasets/endpoint-week2.csv`.
- Project 1 milestones for Week 2 days 1-6.
- 16 YouTube entries and 10 documentation resources, each checked on 2026-11-28. Runtimes left `unknown` when oEmbed did not provide them.
- `CAStore.scheduleCard`, `ensureCard`, `touchLesson`, and `setLessonComplete`. Per-lesson `progress` in the existing localStorage record.
- Root records: `ROADMAP.md` (renamed from `roadmap.md`), `PROGRESS.md`, `TASK_QUEUE.md`, `DECISIONS.md`, `BLOCKERS.md`, `CHANGELOG.md`.
- `archive/README.md`. `.collab/` and `contrib/prompts/` moved there with `git mv`.
- Three smoke checks for Week 2. Suite result: 64/64 (previously 61/61).
- A smoke job in `.github/workflows/validate.yml`.

### Changed

- Service worker cache name `ca-2026-11-28-2`, with the new lesson files and CSV precached.
- Week 2 review quizzes render for any `wNN-r` that has completed lessons, not only Week 1.
- Outline and project copy no longer points at an external AI task manifest.

## 2026-11-28 (already on main, before this change)

- Phase 1 app, Week 1, DDoS bonus, catalogs, Project 1 Week 1, validator, and smoke test.
- Handover note `docs/handover/SPEC_visual_and_collab_t412u_t413u.md`.
