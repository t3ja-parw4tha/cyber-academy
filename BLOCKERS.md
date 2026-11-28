# Blockers

## Physical iPhone

This is the only open blocker. Headless Chrome at 390x844 passes the smoke test, including a service-worker offline load. A real iPhone check (Safari, Add to Home Screen, standalone safe areas, iOS storage eviction) still needs a device. That is archived task `T900`. It does not block Week 4 content.

The app is served at https://cyber-academy-4t1.pages.dev/ for that test. Use Safari on the phone. Do not change DNS or the GitHub Pages custom domain.

## Resolved: public hosting

Cloudflare Pages deploys `main` to https://cyber-academy-4t1.pages.dev/ (a `pages.dev` subdomain, no custom domain). HTTP GET on 2026-11-28 returned 200 and the title Cyber Academy. GitHub Pages still redirects the old `github.io` path because of the existing `tejaparwatha.me` custom domain. That DNS was not changed, and it does not have to change for learners to use the Pages URL.

## Not blockers

- New Week 3 YouTube entries use `duration: "unknown"` when oEmbed did not return a runtime. Titles and channels were confirmed.
- `tools/check_links.mjs` still reports HTTP 403, not 404, for a few older catalog URLs (Splunk, IBM QRadar docs, ISO, CMMC). Those are bot blocks on pre-existing links.
- The GitHub Actions smoke job ran and passed on the Week 2 pull request. It remains in the workflow.
