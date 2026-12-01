# Roadmap

## Phase 1 (done)
Architecture + collaboration system, Week 1 complete, DDoS bonus lesson, 78 outlines, verified media catalog, Project 1 Week 1, PWA/offline, GitHub Pages, CI validation.

## Hosting (blocker)
The Pages build succeeds and passes the smoke test at GitHub's edge. The public URL needs one of these:
1. A subdomain such as `academy.tejaparwatha.me`: add a DNS CNAME to `t3ja-parw4tha.github.io` and set it as this repo's Pages custom domain.
2. Point the apex domain's `/cyber-academy` path at GitHub Pages on the current host.
3. A free static host (Cloudflare Pages / Netlify) connected to this repo.

## Phase 2 (delegated - see `.collab/tasks/`)
- Lessons w02-w13 (ChatGPT, T102-T113) + review days (T120)
- Media research Weeks 2-13 (Gemini 1, T201-T203)
- Visuals Weeks 2-13 (Gemini 2, T301-T303)
- Project 1 Week 2, P2-P5 guides, labs upgrade (Copilot, T401-T410)
- Skill-demand summary (Grok 2, T501)
- iPhone device test (T900)

## Phase 3
Cumulative mock exams, certification-objective mapping views, more interactive simulations (phishing triage, IAM policy evaluator, K8s RBAC), optional private GitHub-Gist sync for progress.

## Update (2026-11-28)
The multi-AI assignment list above is historical. Those files now live in archive/, and the live queue is TASK_QUEUE.md. Weeks 1-6 are complete. Next is the full Project 2 guide (T402). The full Project 3 guide and Week 7 were not started. Hosting for learners is https://cyber-academy-4t1.pages.dev/. Do not change DNS or the GitHub Pages custom domain. Counts and validation are in PROGRESS.md. Handover requirements: docs/handover/SPEC_visual_and_collab_t412u_t413u.md. Search responsiveness checks are part of standard QA (`tests/smoke.mjs` on iPhone and desktop); see PROGRESS.md. Visual QA for Weeks 1-6 and the DDoS lesson is in that same smoke file: overflow, 14px type, expand, and step explanations.
