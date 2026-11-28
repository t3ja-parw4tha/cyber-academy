# Blockers

## Public hosting

GitHub Pages builds from `main`, but the account's user site uses the custom domain `tejaparwatha.me`. `t3ja-parw4tha.github.io/cyber-academy/` redirects there, and that domain's DNS does not point at GitHub Pages, so the public URL does not serve this app. Do not change the custom domain, DNS, or GitHub Pages settings from this repo. Options are listed in [ROADMAP.md](ROADMAP.md). Local and CI checks use a local static server.

## Physical iPhone

Headless Chrome at 390x844 (iPhone-sized, touch) passes the smoke test, including service-worker offline load of a cached lesson. A real iPhone check (Safari, Add to Home Screen, standalone safe areas, iOS storage eviction) still needs a device. That is archived task `T900`. It does not block Week 3 content.

## Not blockers

- YouTube oEmbed does not return video runtime, and the player endpoint asked for a sign-in, so many new Week 2 entries have `duration: "unknown"`. Titles and channels were confirmed. This does not block study.
- `tools/check_links.mjs` reported HTTP 403, not 404, for four pre-existing resources: `splunk-free-courses`, `qradar-docs`, `iso27001`, `cmmc`. The checker treats 403 as blocked-by-bot, not dead. They were not introduced by Week 2.
- The new GitHub Actions smoke job installs Google Chrome from Google's stable deb and `playwright-core`. It has not run on Actions yet. Local smoke is 64/64. If the Chrome package install fails on `ubuntu-latest`, the fix is limited to that workflow step.
