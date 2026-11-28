// Headless smoke test: node tests/smoke.mjs [baseURL]. Extra Chrome flags: CHROME_ARGS='--flag1|--flag2'. Needs playwright-core + a Chrome/Chromium binary (CHROME_PATH).
import { chromium } from 'playwright-core';
const BASE = process.argv[2] || 'http://localhost:8765/';
const exe = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const results = []; const ok = (n, c, d = '') => { results.push([c ? 'PASS' : 'FAIL', n, d]); };
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', ...(process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split('|') : [])] });
for (const vp of [{ name: 'iphone', width: 390, height: 844, mobile: true }, { name: 'desktop', width: 1280, height: 900, mobile: false }]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.mobile, hasTouch: vp.mobile, acceptDownloads: true });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const go = async h => { await page.goto(BASE + h); await page.waitForSelector('body.ready', { timeout: 15000 }); await page.waitForTimeout(150); };
  await go('#/today'); ok(`${vp.name}: today renders`, await page.locator('h1', { hasText: 'Today' }).count() > 0);
  ok(`${vp.name}: ${vp.mobile ? 'bottom nav' : 'sidebar'} visible`, await page.locator(vp.mobile ? '#nav' : '#side').isVisible());
  for (const r of ['curriculum', 'videos', 'library', 'labs', 'projects', 'interview', 'flashcards', 'assess', 'progress', 'notes', 'settings', 'more', 'practice', 'search']) { await go('#/' + r); ok(`${vp.name}: #/${r}`, (await page.locator('main h1').count()) > 0); }
  if (vp.name === 'iphone') {
    await go('#/curriculum'); ok('78 lessons + bonus listed', (await page.locator('a.lesson-row[href^="#/lesson/"]').count()) === 79, String(await page.locator('a.lesson-row[href^="#/lesson/"]').count()));
    for (const t of ['learn', 'visualize', 'watch', 'practice', 'interview']) { await go('#/lesson/w01-d1/' + t); ok('w01-d1 tab ' + t, (await page.locator('#tab').innerText()).length > 50); }
    await go('#/lesson/w01-d1/visualize'); ok('flow SVG rendered', await page.locator('svg.flow').count() > 0);
    await go('#/lesson/w02-d1/learn'); ok('w02-d1 beginner/intermediate/advanced', /Beginner/.test(await page.locator('#tab').innerText()) && /Intermediate/.test(await page.locator('#tab').innerText()) && /Advanced/.test(await page.locator('#tab').innerText()));
    await go('#/lesson/w02-d1/visualize'); ok('w02-d1 visuals render', (await page.locator('svg.flow').count()) > 0 && (await page.locator('svg.chart').count()) > 0);
    await go('#/lesson/w02-d6/practice'); ok('w02-d6 practice has assessment', await page.locator('#quiz .qwrap').count() >= 5);
    await go('#/lesson/w03-d1/learn'); ok('w03-d1 beginner/intermediate/advanced', /Beginner/.test(await page.locator('#tab').innerText()) && /Intermediate/.test(await page.locator('#tab').innerText()) && /Advanced/.test(await page.locator('#tab').innerText()));
    await go('#/lesson/w03-d5/visualize'); ok('w03-d5 attack path renders', await page.locator('.chain .step').count() >= 3);
    await go('#/lesson/w07-b1/visualize'); await page.waitForTimeout(600); ok('DDoS canvas sim rendered', await page.locator('canvas.sim').count() === 1);
    await page.locator('[data-g=mode] .chip', { hasText: 'Volumetric' }).click(); await page.waitForTimeout(800); const over = await page.locator('.viz .detail').first().innerText(); 
    await page.locator('[data-g=mit] .chip', { hasText: 'Scrubbing' }).click(); await page.waitForTimeout(800); const after = await page.locator('.viz .detail').first().innerText();
    ok('DDoS sim: volumetric degrades, scrubbing restores', /degraded/.test(over) && /OK/.test(after), over.slice(0, 60) + ' | ' + after.slice(0, 60));
    ok('timeline + chart + compare in DDoS', (await page.locator('.tl').count()) && (await page.locator('svg.chart').count()) && (await page.locator('.cmp').count()));
    // quiz scoring
    await go('#/lesson/w01-d1/practice'); const q = page.locator('.qwrap').first(); await q.locator('input[type=radio]').nth(1).check(); await q.locator('.check').click();
    ok('quiz scores correct answer', /Correct/.test(await q.locator('.fb').innerText()));
    const q2 = page.locator('.qwrap').nth(1); await q2.locator('input[type=radio]').nth(0).check(); await q2.locator('.check').click(); ok('quiz marks wrong answer', /Not quite/.test(await q2.locator('.fb').innerText()));
    const lab = page.locator('.qwrap').filter({ hasText: 'Architecture labeling' }).first(); const sels = lab.locator('select'); await sels.nth(0).selectOption('Universal Forwarder'); await sels.nth(1).selectOption('Indexer'); await sels.nth(2).selectOption('Search head'); await lab.locator('.check').click(); ok('label assessment', /Correct/.test(await lab.locator('.fb').innerText()));
    // lesson completion + persistence
    await go('#/lesson/w01-d1/learn'); await page.locator('[data-done]').check(); await page.locator('textarea[data-note]').fill('my test note'); await page.waitForTimeout(500);
    await page.reload(); await page.waitForSelector('body.ready'); ok('completion persists after reload', await page.locator('[data-done]').isChecked());
    ok('note persists', (await page.locator('textarea[data-note]').inputValue()) === 'my test note');
    await page.locator('[data-bm]').first().click(); await go('#/notes'); ok('bookmark listed', (await page.locator('main').innerText()).includes('SIEM and Splunk'));
    // flashcards
    await go('#/flashcards'); await page.locator('#addall').click(); await page.waitForTimeout(200); await page.locator('#flip').click(); await page.locator('[data-grade="2"]').click(); ok('flashcard review schedules card', (await page.evaluate(() => Object.values(CAStore.get().cards).filter(c => c.reps === 1).length)) === 1);
    // search
    await go('#/search/password%20spraying'); ok('search finds results', (await page.locator('main .lesson-row').count()) > 3);
    // theme
    await go('#/settings'); await page.locator('[data-theme=dark]').click(); ok('dark mode applies', (await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark');
    // export / import
    const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#exp').click()]); const p = await dl.path(); const fs = await import('fs'); const data = JSON.parse(fs.readFileSync(p, 'utf8'));
    ok('export contains progress', !!data.completed['w01-d1']);
    page.on('dialog', d => d.accept()); await page.locator('#rst').click(); await page.waitForTimeout(200); ok('reset clears', (await page.evaluate(() => Object.keys(CAStore.get().completed).length)) === 0);
    await page.locator('#imp').setInputFiles(p); await page.waitForTimeout(400); ok('import restores', (await page.evaluate(() => !!CAStore.get().completed['w01-d1'])));
    // outline lesson labeled
    await go('#/lesson/w05-d2'); ok('outline lesson labeled incomplete', /Outline - full lesson pending/.test(await page.locator('main').innerText()));
    // service worker + offline
    await page.goto(BASE); await page.waitForSelector('body.ready'); const swOk = await page.evaluate(async () => { const r = await navigator.serviceWorker.ready; return !!r.active; }); ok('service worker active', swOk);
    await page.waitForTimeout(1500); await ctx.setOffline(true); await page.goto(BASE + '#/lesson/w01-d3/learn').catch(() => {}); await page.waitForSelector('body.ready', { timeout: 8000 }).catch(() => {}); ok('offline: lesson loads from cache', (await page.locator('#tab').innerText().catch(() => '')).length > 50); await ctx.setOffline(false);
    ok('manifest link present', await page.locator('link[rel=manifest]').count() === 1); ok('apple-touch-icon present', await page.locator('link[rel=apple-touch-icon]').count() === 1);
  }
  ok(`${vp.name}: no JS errors`, errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}
await browser.close();
results.forEach(r => console.log(r.join('  ')));
const fails = results.filter(r => r[0] === 'FAIL').length; console.log(`\n${results.length - fails}/${results.length} passed`); process.exit(fails ? 1 : 0);
