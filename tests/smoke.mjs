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
    await go('#/lesson/w04-d1/learn'); ok('w04-d1 beginner/intermediate/advanced', /Beginner/.test(await page.locator('#tab').innerText()) && /Intermediate/.test(await page.locator('#tab').innerText()) && /Advanced/.test(await page.locator('#tab').innerText()));
    await go('#/lesson/w04-d6/practice'); ok('w04-d6 practice has assessment', await page.locator('#quiz .qwrap').count() >= 5);
    await go('#/lesson/w05-d1/learn'); ok('w05-d1 beginner/intermediate/advanced', /Beginner/.test(await page.locator('#tab').innerText()) && /Intermediate/.test(await page.locator('#tab').innerText()) && /Advanced/.test(await page.locator('#tab').innerText()));
    await go('#/lesson/w05-d6/practice'); ok('w05-d6 practice has assessment', await page.locator('#quiz .qwrap').count() >= 5);
    await go('#/lesson/w06-d1/learn'); ok('w06-d1 beginner/intermediate/advanced', /Beginner/.test(await page.locator('#tab').innerText()) && /Intermediate/.test(await page.locator('#tab').innerText()) && /Advanced/.test(await page.locator('#tab').innerText()));
    await go('#/lesson/w06-d6/practice'); ok('w06-d6 practice has assessment', await page.locator('#quiz .qwrap').count() >= 5);
    await go('#/lesson/w07-d1/learn'); ok('w07-d1 beginner/intermediate/advanced', /Beginner/.test(await page.locator('#tab').innerText()) && /Intermediate/.test(await page.locator('#tab').innerText()) && /Advanced/.test(await page.locator('#tab').innerText()));
    await go('#/lesson/w08-d1/learn'); ok('w08-d1 beginner/intermediate/advanced', /Beginner/.test(await page.locator('#tab').innerText()) && /Intermediate/.test(await page.locator('#tab').innerText()) && /Advanced/.test(await page.locator('#tab').innerText()));
    await go('#/lesson/w09-d1/learn'); ok('w09-d1 beginner/intermediate/advanced', /Beginner/.test(await page.locator('#tab').innerText()) && /Intermediate/.test(await page.locator('#tab').innerText()) && /Advanced/.test(await page.locator('#tab').innerText()));
    await go('#/lesson/w10-d1/learn'); ok('w10-d1 beginner/intermediate/advanced', /Beginner/.test(await page.locator('#tab').innerText()) && /Intermediate/.test(await page.locator('#tab').innerText()) && /Advanced/.test(await page.locator('#tab').innerText()));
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
    await go('#/search/service%20account'); ok('search index includes week 4 GCP lesson', await page.evaluate(() => CAApp.query('service account').some(r => String(r.route).indexOf('#/lesson/w04-d1') === 0)));
    await go('#/search/Kerberos'); ok('search index includes week 5 Active Directory lesson', await page.evaluate(() => CAApp.query('Kerberos').some(r => String(r.route).indexOf('#/lesson/w05-d1') === 0)));
    await go('#/search/just-in-time'); ok('search index includes week 6 PAM lesson', await page.evaluate(() => CAApp.query('just-in-time').some(r => String(r.route).indexOf('#/lesson/w06-d1') === 0)));
    await go('#/search/App-ID'); ok('search index includes week 7 Palo Alto lesson', await page.evaluate(() => CAApp.query('App-ID').some(r => String(r.route).indexOf('#/lesson/w07-d1') === 0)));
    await go('#/search/CVSS'); ok('search index includes week 8 vulnerability lesson', await page.evaluate(() => CAApp.query('CVSS').some(r => String(r.route).indexOf('#/lesson/w08-d1') === 0)));
    await go('#/search/ISMS'); ok('search index includes week 9 ISO lesson', await page.evaluate(() => CAApp.query('ISMS').some(r => String(r.route).indexOf('#/lesson/w09-d1') === 0)));
    await go('#/search/sensitivity%20label'); ok('search index includes week 10 classification lesson', await page.evaluate(() => CAApp.query('sensitivity label').some(r => String(r.route).indexOf('#/lesson/w10-d1') === 0)));
    // theme
    await go('#/settings'); await page.locator('[data-theme=dark]').click(); ok('dark mode applies', (await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark');
    // export / import
    const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#exp').click()]); const p = await dl.path(); const fs = await import('fs'); const data = JSON.parse(fs.readFileSync(p, 'utf8'));
    ok('export contains progress', !!data.completed['w01-d1']);
    page.on('dialog', d => d.accept()); await page.locator('#rst').click(); await page.waitForTimeout(200); ok('reset clears', (await page.evaluate(() => Object.keys(CAStore.get().completed).length)) === 0);
    await page.locator('#imp').setInputFiles(p); await page.waitForTimeout(400); ok('import restores', (await page.evaluate(() => !!CAStore.get().completed['w01-d1'])));
    // outline lesson labeled
    await go('#/lesson/w11-d1'); ok('outline lesson labeled incomplete', /Outline - full lesson pending/.test(await page.locator('main').innerText()));
    // service worker + offline
    await page.goto(BASE); await page.waitForSelector('body.ready'); const swOk = await page.evaluate(async () => { const r = await navigator.serviceWorker.ready; return !!r.active; }); ok('service worker active', swOk);
    await page.waitForTimeout(1500); await ctx.setOffline(true); await page.goto(BASE + '#/lesson/w01-d3/learn').catch(() => {}); await page.waitForSelector('body.ready', { timeout: 8000 }).catch(() => {}); ok('offline: lesson loads from cache', (await page.locator('#tab').innerText().catch(() => '')).length > 50); await ctx.setOffline(false);
    ok('manifest link present', await page.locator('link[rel=manifest]').count() === 1); ok('apple-touch-icon present', await page.locator('link[rel=apple-touch-icon]').count() === 1);
  }
  // Search perf: both viewports. Index is built before the keystrokes that are timed.
  await go('#/search');
  await page.evaluate(() => CAApp.ensureSearchIndex());
  const lessonDuring = [];
  const onLesson = req => { if (/\/content\/lessons\/.+\.json(\?|$)/.test(req.url())) lessonDuring.push(req.url()); };
  page.on('request', onLesson);
  await page.evaluate(() => {
    CAApp.perf.inputMs.length = 0; CAApp.perf.paintMs.length = 0;
    window.__lt = []; window.__ltErr = '';
    window.__sq = document.getElementById('sq');
    try {
      const po = new PerformanceObserver(list => { for (const e of list.getEntries()) if (e.duration > 50) window.__lt.push(Math.round(e.duration)); });
      po.observe({ type: 'longtask', buffered: false });
    } catch (e) { window.__ltErr = String(e); }
  });
  const sq = page.locator('#sq');
  await sq.click();
  let typed = '', typingOk = true, stable = true; const typingDetail = [];
  for (const ch of 'splunk') {
    await sq.press(ch); typed += ch;
    const st = await page.evaluate(() => { const i = document.getElementById('sq'); return { v: i.value, s: i.selectionStart, e: i.selectionEnd, focused: document.activeElement === i, same: i === window.__sq }; });
    if (!(st.focused && st.v === typed && st.s === typed.length && st.e === typed.length)) { typingOk = false; typingDetail.push(typed + ':' + JSON.stringify(st)); }
    if (!st.same) stable = false;
  }
  ok(`${vp.name}: typing keeps focus, value, and caret`, typingOk, typingDetail.join(' | '));
  ok(`${vp.name}: search input node stays the same`, stable);
  await page.evaluate(() => { const i = document.getElementById('sq'); i.focus(); i.setSelectionRange(3, 3); });
  await sq.press('X');
  const mid = await page.evaluate(() => { const i = document.getElementById('sq'); return { v: i.value, s: i.selectionStart, e: i.selectionEnd, focused: document.activeElement === i, same: i === window.__sq }; });
  ok(`${vp.name}: caret stays where the character was inserted`, mid.focused && mid.same && mid.v === 'splXunk' && mid.s === 4 && mid.e === 4, JSON.stringify(mid));
  const ime = await page.evaluate(() => {
    const i = document.getElementById('sq'); i.focus(); i.value = ''; i.setSelectionRange(0, 0);
    i.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    i.value = 'に';
    i.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'に', inputType: 'insertCompositionText', isComposing: true }));
    const during = { v: i.value, same: document.getElementById('sq') === window.__sq, focused: document.activeElement === i };
    i.value = '日';
    i.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '日' }));
    i.dispatchEvent(new InputEvent('input', { bubbles: true, data: '日', inputType: 'insertCompositionText' }));
    const after = { v: i.value, same: document.getElementById('sq') === window.__sq, focused: document.activeElement === i };
    return { during, after };
  });
  ok(`${vp.name}: IME composition keeps the same input`, ime.during.focused && ime.during.same && ime.during.v === 'に' && ime.after.focused && ime.after.same && ime.after.v === '日', JSON.stringify(ime));
  await page.waitForTimeout(280);
  const perf = await page.evaluate(() => {
    const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : 0; };
    return { n: CAApp.perf.inputMs.length, inMed: med(CAApp.perf.inputMs), inMax: Math.max(0, ...CAApp.perf.inputMs), paintN: CAApp.perf.paintMs.length, paintMed: med(CAApp.perf.paintMs), paintMax: Math.max(0, ...CAApp.perf.paintMs), lt: window.__lt, ltErr: window.__ltErr };
  });
  ok(`${vp.name}: keystroke handler median under 16ms`, perf.n >= 6 && perf.inMed < 16, JSON.stringify(perf));
  ok(`${vp.name}: no long task over 50ms while typing`, (perf.ltErr ? perf.inMax < 16 && perf.paintMax < 50 : perf.lt.length === 0 && perf.paintMax < 50), JSON.stringify(perf));
  ok(`${vp.name}: no lesson JSON fetch while typing`, lessonDuring.length === 0, lessonDuring.slice(0, 2).join(' '));
  page.off('request', onLesson);
  const bench = await page.evaluate(() => CAApp.benchSearch(5));
  ok(`${vp.name}: 5x search index stays under 16ms median`, bench.base >= 78 && bench.items >= bench.base * 5 && bench.median < 16, JSON.stringify({ base: bench.base, items: bench.items, median: Math.round(bench.median * 100) / 100, max: Math.round(bench.max * 100) / 100 }));
  const inv = await page.evaluate(() => {
    const before = CAApp.contentVersion();
    CAApp.D.all.push({ id: 'w99-d9', week: 1, day: 1, title: 'ZZQX Synthetic Index Lesson', status: 'outline', outline: { concept: 'zzqx token', lab: '', question: 'zzqx?', answer: 'zzqx', resources: [], searchFallbacks: [] } });
    CAApp.invalidateSearch();
    const after = CAApp.contentVersion();
    const hit = CAApp.query('zzqx').some(r => r.title.indexOf('ZZQX') >= 0);
    CAApp.D.all.pop(); CAApp.invalidateSearch();
    return { changed: before !== after, hit };
  });
  ok(`${vp.name}: search index invalidates when content changes`, inv.changed && inv.hit, JSON.stringify(inv));
  const nav = await page.evaluate(async hashes => {
    const out = [];
    for (const h of hashes) {
      const t0 = performance.now();
      location.hash = h;
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const h1 = document.querySelector('main h1');
      out.push({ h, ms: performance.now() - t0, title: h1 ? h1.textContent : '' });
    }
    return out;
  }, ['#/today', '#/curriculum', '#/practice', '#/videos', '#/search', '#/lesson/w03-d1/learn']);
  const navMax = Math.max(...nav.map(t => t.ms));
  const navMed = nav.map(t => t.ms).sort((a, b) => a - b)[Math.floor((nav.length - 1) / 2)];
  ok(`${vp.name}: route navigation stays responsive`, nav.every(t => t.title) && navMax < 1200 && navMed < 600, nav.map(t => t.h + ':' + Math.round(t.ms) + (t.title ? '' : ':empty')).join(' '));
  ok(`${vp.name}: no JS errors`, errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}
// ============================================================================
// Visual readability QA (append-only section)
// Weeks 1-10 and w07-b1, iPhone 390x844 and desktop 1280x900.
// Kept separate from the search/perf checks above.
// ============================================================================
{
  const { readdirSync } = await import('node:fs');
  const path = await import('node:path');
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
  const lessonIds = [];
  for (const week of ['w01', 'w02', 'w03', 'w04', 'w05', 'w06', 'w07', 'w08', 'w09', 'w10']) {
    for (const f of readdirSync(path.join(root, 'content/lessons', week)).sort()) {
      if (/^w\d\d-d\d\.json$/.test(f)) lessonIds.push(f.replace(/\.json$/, ''));
    }
  }
  lessonIds.push('w07-b1');
  const auditJs = () => {
    const rows = [];
    document.querySelectorAll('figure.viz').forEach(viz => {
      const title = (viz.querySelector('.viz-title') || {}).textContent || 'visual';
      const overflow = [], fonts = [];
      const walk = el => {
        for (const child of el.children) {
          const cs = getComputedStyle(child);
          if (cs.display === 'none' || cs.visibility === 'hidden') continue;
          const r = child.getBoundingClientRect();
          const inScroll = !!(child.closest('.viz-scroll') && !child.classList.contains('viz-scroll'));
          if (!inScroll && r.width > 1 && child.parentElement) {
            const p = child.parentElement.getBoundingClientRect();
            if (r.left < p.left - 4 || r.right > p.right + 4) {
              const name = (child.className && child.className.baseVal !== undefined) ? child.className.baseVal : (child.className || child.tagName);
              overflow.push(String(name).slice(0, 48));
            }
          }
          const hasText = [...child.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || child.tagName === 'text';
          const fs = parseFloat(cs.fontSize);
          if (hasText && fs < 14) fonts.push(fs.toFixed(1) + ' ' + child.tagName + ' ' + (child.textContent || '').trim().slice(0, 24));
          walk(child);
        }
      };
      walk(viz);
      rows.push({ title, overflow: overflow.slice(0, 5), fonts: fonts.slice(0, 5), steps: viz.querySelectorAll('[data-step]').length });
    });
    return rows;
  };
  for (const vp of [{ name: 'iphone', width: 390, height: 844, mobile: true }, { name: 'desktop', width: 1280, height: 900, mobile: false }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.mobile, hasTouch: vp.mobile });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    for (const id of lessonIds) {
      await page.goto(BASE + '#/lesson/' + id + '/visualize');
      await page.waitForSelector('figure.viz', { timeout: 15000 });
      await page.waitForTimeout(120);
      const rows = await page.evaluate(auditJs);
      for (const row of rows) {
        ok(`${vp.name} ${id} no horizontal overflow: ${row.title}`, row.overflow.length === 0, row.overflow.join('; '));
        ok(`${vp.name} ${id} visual text >=14px: ${row.title}`, row.fonts.length === 0, row.fonts.join('; '));
      }
      const figs = page.locator('figure.viz');
      const n = await figs.count();
      for (let i = 0; i < n; i++) {
        const fig = figs.nth(i);
        const title = (await fig.locator('.viz-title').innerText()).slice(0, 72);
        if (await page.locator('dialog.viz-dialog[open]').count()) await page.keyboard.press('Escape');
        await fig.locator('.viz-expand').click();
        const opened = await page.locator('dialog.viz-dialog[open]').count() === 1;
        if (i === 0) await page.keyboard.press('Escape');
        else await page.locator('dialog.viz-dialog[open] .viz-close').click();
        await page.waitForTimeout(40);
        const closed = await page.locator('dialog.viz-dialog[open]').count() === 0;
        ok(`${vp.name} ${id} expand opens and closes: ${title}`, opened && closed);
        const step = await fig.evaluate(node => {
          const steps = [...node.querySelectorAll('[data-step]')];
          const detail = node.querySelector('.detail');
          if (!steps.length || !detail) return { ok: false, detail: 'missing step or panel' };
          const fire = el => el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
          fire(steps[0]);
          const t1 = detail.innerText.trim();
          if (steps.length === 1) return { ok: t1.length > 8 && !/Select a step to read/.test(t1), detail: t1.slice(0, 90) };
          fire(steps[1]);
          const t2 = detail.innerText.trim();
          return { ok: t1.length > 8 && t2.length > 8 && t1 !== t2, detail: (t1.slice(0, 40) + ' || ' + t2.slice(0, 40)) };
        });
        ok(`${vp.name} ${id} step updates explanation: ${title}`, step.ok, step.detail);
      }
      const dirs = await page.evaluate(() => {
        const flows = [...document.querySelectorAll('svg.flow')].map(s => s.getAttribute('data-dir'));
        let down = 0, right = 0;
        document.querySelectorAll('figure.viz .arrow').forEach(a => {
          const d = a.querySelector('.dir-down'), r = a.querySelector('.dir-right');
          if (d && getComputedStyle(d).display !== 'none') down++;
          if (r && getComputedStyle(r).display !== 'none') right++;
        });
        return { flows, down, right };
      });
      if (dirs.flows.length) ok(`${vp.name} ${id} flow layout ${vp.mobile ? 'stacks down' : 'runs across'}`, dirs.flows.every(d => vp.mobile ? d === 'down' : d === 'right'), dirs.flows.join(','));
      if (dirs.down + dirs.right) ok(`${vp.name} ${id} connectors point ${vp.mobile ? 'down' : 'across'}`, vp.mobile ? dirs.down > 0 && dirs.right === 0 : dirs.right > 0 && dirs.down === 0, JSON.stringify(dirs));
      const wrapped = await page.evaluate(() => {
        const gaps = [];
        let dangling = 0;
        document.querySelectorAll('.chain').forEach(chain => {
          const steps = [...chain.querySelectorAll(':scope > .step')];
          if (steps.length < 2) return;
          const rects = steps.map(s => s.getBoundingClientRect());
          const rows = [];
          rects.forEach(r => {
            let row = rows.find(g => Math.abs(g.top - r.top) < 3);
            if (!row) rows.push(row = { top: r.top, bottom: r.bottom });
            else { row.top = Math.min(row.top, r.top); row.bottom = Math.max(row.bottom, r.bottom); }
          });
          if (rows.length < 2) return;
          rows.sort((a, b) => a.top - b.top);
          for (let i = 1; i < rows.length; i++) gaps.push(rows[i].top - rows[i - 1].bottom);
          steps.forEach((s, i) => {
            if (!i || rects[i].top <= rects[i - 1].top + 3) return;
            const arrow = s.previousElementSibling;
            if (!arrow || !arrow.classList.contains('arrow')) return;
            const ar = arrow.getBoundingClientRect();
            if (getComputedStyle(arrow).display !== 'none' && ar.width > 1 && ar.height > 1 && ar.left + 2 >= rects[i - 1].right && ar.bottom <= rects[i].top + 1) dangling++;
          });
        });
        return { wrapped: gaps.length > 0, minGap: gaps.length ? Math.min(...gaps) : null, dangling };
      });
      if (wrapped.wrapped) ok(`${vp.name} ${id} wrapped rows do not touch`, wrapped.minGap >= 12 && wrapped.dangling === 0, JSON.stringify(wrapped));
    }
    ok(`${vp.name}: visual QA no JS errors`, errs.length === 0, errs.slice(0, 3).join(' | '));
    await ctx.close();
  }
}
// Desktop SPL grid. Fails on the flex-wrap layout: a hidden full-width
// connector still sits between rows, and the visible joins are dashes.
{
  const splAudit = () => {
    const chain = document.querySelector('.chain.spl');
    if (!chain) return { ok: false, detail: 'missing spl chain' };
    const steps = [...chain.querySelectorAll(':scope > .step')].map(s => {
      const r = s.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: r.height, width: r.width };
    });
    const rows = [];
    steps.forEach(r => {
      let row = rows.find(g => Math.abs(g.top - r.top) < 3);
      if (!row) rows.push(row = { top: r.top, bottom: r.bottom, heights: [], widths: [] });
      row.top = Math.min(row.top, r.top);
      row.bottom = Math.max(row.bottom, r.bottom);
      row.heights.push(r.height);
      row.widths.push(r.width);
    });
    rows.sort((a, b) => a.top - b.top);
    const problems = [];
    if (rows.length < 2) problems.push('expected at least 2 rows, got ' + rows.length);
    for (let i = 1; i < rows.length; i++) {
      const gap = rows[i].top - rows[i - 1].bottom;
      if (gap < 12) problems.push('row gap ' + gap.toFixed(1));
      if (rows[i].top < rows[i - 1].bottom - 0.5) problems.push('rows overlap');
    }
    rows.forEach((row, i) => {
      if (Math.max(...row.heights) - Math.min(...row.heights) > 2) problems.push('height row ' + i);
      if (Math.max(...row.widths) - Math.min(...row.widths) > 2) problems.push('width row ' + i);
    });
    const arrows = [...chain.querySelectorAll(':scope > .arrow')];
    const shown = a => {
      const cs = getComputedStyle(a);
      const r = a.getBoundingClientRect();
      return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 1 && r.height > 1;
    };
    arrows.forEach((a, n) => {
      if (!shown(a)) return;
      const ar = a.getBoundingClientRect();
      const midY = (ar.top + ar.bottom) / 2;
      const band = (s) => Math.abs(((s.top + s.bottom) / 2) - midY);
      const next = steps.filter(s => s.left >= ar.right - 8).sort((p, q) => band(p) - band(q) || p.left - q.left)[0];
      const prev = steps.filter(s => s.right <= ar.left + 8).sort((p, q) => band(p) - band(q) || q.right - p.right)[0];
      const glyph = (a.querySelector('.dir-right') || a).textContent || '';
      if (!next) problems.push('connector ' + n + ' missing right neighbour');
      else if (!prev || Math.abs(prev.top - next.top) > 3) problems.push('connector ' + n + ' reaches another row');
      else if (midY < prev.top - 4 || midY > prev.bottom + 4 || ar.left < prev.right - 8 || ar.right > next.left + 8) problems.push('connector ' + n + ' is not in the gap');
      else if (!glyph.includes('→')) problems.push('connector ' + n + ' is not a directional arrow');
    });
    const visible = arrows.filter(a => shown(a) && (a.textContent || '').includes('→')).length;
    if (!visible) problems.push('no directional arrow between cards');
    const stepEls = [...chain.querySelectorAll(':scope > .step')];
    stepEls.forEach((s, i) => {
      const raw = getComputedStyle(s, '::after').content;
      if (!raw || raw === 'none' || raw === 'normal') return;
      const text = raw.replace(/^["']|["']$/g, '');
      if (!/[↓↩]/.test(text)) return;
      const next = stepEls[i + 1];
      if (!next) { problems.push('wrap marker after the last step'); return; }
      const mid = (s.getBoundingClientRect().left + s.getBoundingClientRect().right) / 2;
      const nr = next.getBoundingClientRect();
      if (mid < nr.left - 8 || mid > nr.left + Math.min(48, nr.width)) problems.push('down marker on step ' + (i + 1) + ' does not meet step ' + (i + 2));
    });
    const cues = [...chain.querySelectorAll(':scope > .wrap-cue')];
    if (rows.length > 1 && !cues.length) problems.push('missing wrap cue');
    cues.forEach((cue, n) => {
      if (parseFloat(getComputedStyle(cue).fontSize) < 14) problems.push('wrap cue ' + n + ' is under 14px');
      const said = ((cue.textContent || '').match(/step\s+(\d+)/) || [])[1];
      let next = cue.nextElementSibling;
      while (next && !next.classList.contains('step')) next = next.nextElementSibling;
      const no = next && next.querySelector('.step-no') ? next.querySelector('.step-no').textContent.trim() : '';
      if (said !== no) problems.push('wrap cue ' + n + ' says step ' + said + ' but the next card is ' + no);
    });
    return { ok: problems.length === 0, detail: problems.join('; ') || ('rows ' + rows.length + ' arrows ' + visible) };
  };
  for (const vp of [{ name: 'desktop-1280', width: 1280, height: 900 }, { name: 'desktop-1024', width: 1024, height: 768 }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    await page.goto(BASE + '#/lesson/w01-d2/visualize');
    await page.waitForSelector('.chain.spl');
    await page.waitForTimeout(350);
    const result = await page.evaluate(splAudit);
    ok(`${vp.name} SPL grid rows, gap, and same-row arrows`, result.ok, result.detail);
    await ctx.close();
  }
}
// A newer service worker takes control and the page reloads onto that VERSION once.
// The update check fetches sw.js from the server, so the test swaps the cache name on disk and restores it.
{
  const fs = await import('node:fs');
  const path = await import('node:path');
  const swPath = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'sw.js');
  const original = fs.readFileSync(swPath, 'utf8');
  const withVersion = v => original.replace(/const VERSION = '[^']+';/, `const VERSION = '${v}';`);
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const swVersion = async () => {
    try {
      return await page.evaluate(() => new Promise(resolve => {
        const c = navigator.serviceWorker && navigator.serviceWorker.controller;
        if (!c) return resolve('');
        const channel = new MessageChannel();
        const timer = setTimeout(() => resolve(''), 2000);
        channel.port1.onmessage = e => { clearTimeout(timer); resolve(e.data); };
        c.postMessage('version', [channel.port2]);
      }));
    } catch (err) { return ''; }
  };
  let loads = 0;
  page.on('load', () => { loads += 1; });
  try {
    fs.writeFileSync(swPath, withVersion('ca-test-old'));
    await page.goto(BASE);
    await page.waitForSelector('body.ready', { timeout: 15000 });
    let first = '';
    for (let i = 0; i < 40 && first !== 'ca-test-old'; i++) { first = await swVersion(); if (first !== 'ca-test-old') await page.waitForTimeout(250); }
    const loadsAfterInstall = loads;
    await page.waitForTimeout(1000);
    ok('first service worker stays on its version', first === 'ca-test-old' && loads === loadsAfterInstall, first + ' loads ' + loads);
    fs.writeFileSync(swPath, withVersion('ca-test-new'));
    const loadsBefore = loads;
    await page.reload().catch(() => {});
    let settled = '';
    for (let i = 0; i < 60 && settled !== 'ca-test-new'; i++) { settled = await swVersion(); if (settled !== 'ca-test-new') await page.waitForTimeout(250); }
    await page.waitForTimeout(1000);
    settled = await swVersion();
    const extra = loads - loadsBefore;
    ok('new sw version takes control and the page reloads onto it', settled === 'ca-test-new' && extra === 2, settled + ' extra loads ' + extra);
  } finally {
    fs.writeFileSync(swPath, original);
    await ctx.close();
  }
}
await browser.close();
results.forEach(r => console.log(r.join('  ')));
const fails = results.filter(r => r[0] === 'FAIL').length; console.log(`\n${results.length - fails}/${results.length} passed`); process.exit(fails ? 1 : 0);
