/* Cyber Academy visual component library.
 * Config-driven, app-owned SVG/Canvas. No dependencies. Every simulation is illustrative only.
 * Usage: CAVisuals.render(containerEl, {component, title, caption, teaches, config})
 * Components: flow, sequence, traffic, timeline, chart, heatmap, attackpath, pipeline, layers, compare, text
 * Spec: schema/visual-components.md
 */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PALETTE = ['var(--accent)', 'var(--warn)', 'var(--ok)', 'var(--bad)', '#a78bfa', '#f472b6'];
  let uid = 0;

  function frame(el, v, inner) {
    el.innerHTML = `<figure class="viz"><figcaption><b>${esc(v.title || '')}</b>${v.teaches ? `<span class="teaches">Teaches: ${esc(v.teaches)}</span>` : ''}</figcaption><div class="viz-body"></div>${v.caption ? `<p class="viz-cap">${esc(v.caption)}</p>` : ''}</figure>`;
    const body = el.querySelector('.viz-body');
    if (inner) body.innerHTML = inner;
    return body;
  }

  // ---------- flow: nodes + edges, optional animated packets, tap for detail ----------
  function flowSVG(cfg, opts = {}) {
    const W = cfg.width || 640, H = cfg.height || 300, id = 'f' + (++uid);
    const nodes = Object.fromEntries((cfg.nodes || []).map(n => [n.id, n]));
    const bw = n => Math.max(90, Math.min(170, (String(n.label).length * 7.2) + 20)), bh = n => n.sub ? 46 : 32;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="flow" role="img" aria-label="${esc(cfg.ariaLabel || 'diagram')}"><defs><marker id="${id}a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="var(--muted)"/></marker></defs>`;
    (cfg.edges || []).forEach((e, i) => {
      const a = nodes[e.source], b = nodes[e.target]; if (!a || !b) return;
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      const ox = dx / len, oy = dy / len;
      const pad = n => Math.min(bw(n) / 2 / (Math.abs(ox) || 1e-6), bh(n) / 2 / (Math.abs(oy) || 1e-6)) + 4;
      const x1 = a.x + ox * pad(a), y1 = a.y + oy * pad(a), x2 = b.x - ox * pad(b), y2 = b.y - oy * pad(b);
      const pid = `${id}e${i}`;
      s += `<path id="${pid}" d="M${x1},${y1}L${x2},${y2}" class="edge" marker-end="url(#${id}a)"/>`;
      if (e.label) s += `<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 6}" class="elabel">${esc(e.label)}</text>`;
      if (e.animate && !reduced() && !opts.static) s += `<circle r="4" class="packet"><animateMotion dur="${e.duration || 2.2}s" repeatCount="indefinite" begin="${(i * 0.37) % 2}s"><mpath href="#${pid}"/></animateMotion></circle>`;
    });
    (cfg.nodes || []).forEach(n => {
      const w = bw(n), h = bh(n), label = n.blank ? (opts.blankLabel ? opts.blankLabel(n) : '?') : n.label;
      s += `<g class="node${n.blank ? ' blank' : ''}${n.detail ? ' tappable' : ''}" data-id="${esc(n.id)}" tabindex="${n.detail ? 0 : -1}"><rect x="${n.x - w / 2}" y="${n.y - h / 2}" width="${w}" height="${h}" rx="10"/><text x="${n.x}" y="${n.y + (n.sub ? -4 : 4)}" class="nlabel">${esc(label)}</text>${n.sub && !n.blank ? `<text x="${n.x}" y="${n.y + 13}" class="nsub">${esc(n.sub)}</text>` : ''}</g>`;
    });
    return s + '</svg>';
  }
  function flow(el, v) {
    const body = frame(el, v, flowSVG(v.config) + '<div class="detail muted">Tap a box to see what it does.</div>');
    const det = body.querySelector('.detail');
    body.querySelectorAll('.node.tappable').forEach(g => {
      const show = () => { const n = v.config.nodes.find(x => x.id === g.dataset.id); body.querySelectorAll('.node').forEach(x => x.classList.remove('sel')); g.classList.add('sel'); det.innerHTML = `<b>${esc(n.label)}</b> - ${esc(n.detail)}`; };
      g.addEventListener('click', show); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
    });
  }

  // ---------- sequence: actors + stepped messages ----------
  function sequence(el, v) {
    const c = v.config, actors = c.actors || [], steps = c.steps || [];
    const W = Math.max(480, actors.length * 150), colW = W / actors.length, rowH = 44, H = 60 + steps.length * rowH + 20;
    const x = a => colW * actors.indexOf(a) + colW / 2;
    let svg = `<svg viewBox="0 0 ${W} ${H}" class="seq"><defs><marker id="sq${++uid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="var(--accent)"/></marker></defs>`;
    const mk = 'sq' + uid;
    actors.forEach(a => { svg += `<rect x="${x(a) - 60}" y="8" width="120" height="30" rx="8" class="actor"/><text x="${x(a)}" y="28" class="nlabel">${esc(a)}</text><line x1="${x(a)}" y1="38" x2="${x(a)}" y2="${H - 10}" class="life"/>`; });
    steps.forEach((s, i) => { const y = 66 + i * rowH, x1 = x(s.from), x2 = x(s.to); svg += `<g class="msg" data-i="${i}"><line x1="${x1}" y1="${y}" x2="${x2 + (x2 > x1 ? -4 : 4)}" y2="${y}" marker-end="url(#${mk})"/><text x="${(x1 + x2) / 2}" y="${y - 7}" class="elabel">${i + 1}. ${esc(s.label)}</text></g>`; });
    svg += '</svg>';
    const body = frame(el, v, svg + `<div class="row"><button class="btn" data-a="prev">Back</button><button class="btn primary" data-a="next">Next step</button><button class="btn" data-a="all">Show all</button></div><div class="detail muted"></div>`);
    let cur = -1; const msgs = body.querySelectorAll('.msg'), det = body.querySelector('.detail');
    const upd = () => { msgs.forEach((m, i) => m.style.opacity = i <= cur ? 1 : 0.12); const s = steps[cur]; det.innerHTML = s ? `<b>Step ${cur + 1}:</b> ${esc(s.note || s.label)}` : 'Press Next to walk through the flow.'; };
    body.querySelector('[data-a=next]').onclick = () => { cur = Math.min(steps.length - 1, cur + 1); upd(); };
    body.querySelector('[data-a=prev]').onclick = () => { cur = Math.max(-1, cur - 1); upd(); };
    body.querySelector('[data-a=all]').onclick = () => { cur = steps.length - 1; upd(); };
    upd();
  }

  // ---------- traffic: canvas DDoS / traffic simulator (illustrative, no network activity) ----------
  function traffic(el, v) {
    const c = v.config, modes = c.modes || [], mits = c.mitigations || [];
    const body = frame(el, v, `<div class="small muted">Attack</div><div class="chips" data-g="mode">${modes.map((m, i) => `<button class="chip${i === 0 ? ' on' : ''}" data-id="${esc(m.id)}">${esc(m.label)}</button>`).join('')}</div>
      <div class="small muted">Mitigations (toggle)</div><div class="chips" data-g="mit">${mits.map(m => `<button class="chip toggle" data-id="${esc(m.id)}" aria-pressed="false">${esc(m.label)}</button>`).join('')}</div>
      <canvas class="sim" width="640" height="260" aria-label="traffic simulation"></canvas>
      <div class="meter"><span></span></div><div class="detail muted"></div>
      <p class="sim-note">Simulation - illustrative only. No real traffic is generated.</p>`);
    const cv = body.querySelector('canvas'), ctx = cv.getContext('2d'), meter = body.querySelector('.meter span'), det = body.querySelector('.detail');
    let mode = modes[0], on = new Set(), parts = [], hist = [], t = 0, raf = 0, last = 0;
    const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888';
    const pass = () => { if (mode.kind === 'normal') return 1; let p = 1; on.forEach(id => { const m = mits.find(x => x.id === id); p *= 1 - ((m.blocks || {})[mode.kind] || 0); }); return p; };
    body.querySelectorAll('[data-g=mode] .chip').forEach(b => b.onclick = () => { body.querySelectorAll('[data-g=mode] .chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); mode = modes.find(m => m.id === b.dataset.id); });
    body.querySelectorAll('[data-g=mit] .chip').forEach(b => b.onclick = () => { const id = b.dataset.id; on.has(id) ? on.delete(id) : on.add(id); b.classList.toggle('on'); b.setAttribute('aria-pressed', on.has(id)); });
    function step(ts) {
      if (!cv.isConnected) return cancelAnimationFrame(raf);
      const dt = Math.min(50, ts - (last || ts)); last = ts; t += dt;
      const W = cv.width, H = cv.height, chartH = 70, simH = H - chartH - 10, tx = W - 70, edge = W * 0.62;
      const n = mode.sources, srcs = Array.from({ length: n }, (_, i) => ({ x: 24 + (i % 3) * 18, y: 16 + (i * (simH - 32) / Math.max(1, n - 1)) }));
      const spawn = mode.rate * dt / 1000 * (reduced() ? 0.3 : 1);
      for (let k = 0; k < spawn; k++) { const s = srcs[Math.floor(Math.random() * n)]; const bad = mode.kind !== 'normal' && Math.random() > 0.08; parts.push({ x: s.x, y: s.y, vy: (simH / 2 - s.y), bad, drop: bad && Math.random() > pass() }); }
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = css('--panel2'); ctx.fillRect(0, 0, W, simH);
      if (on.size && mode.kind !== 'normal') { ctx.strokeStyle = css('--ok'); ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(edge, 6); ctx.lineTo(edge, simH - 6); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = css('--ok'); ctx.font = '11px system-ui'; ctx.fillText('mitigation edge', edge - 40, 12); }
      ctx.fillStyle = css('--muted'); srcs.forEach(s => { ctx.beginPath(); ctx.arc(s.x, s.y, 3, 0, 7); ctx.fill(); });
      let arrived = 0; const speed = 0.35 * dt;
      parts = parts.filter(p => { const k = speed / Math.max(1, tx - p.x); p.x += speed; p.y += p.vy * k * 1.0; p.vy *= 0.99; if (p.drop && p.x >= edge) return false; if (p.x >= tx) { arrived++; return false; } ctx.fillStyle = p.bad ? css('--bad') : css('--accent'); ctx.fillRect(p.x, p.y, 3, 3); return true; });
      if (parts.length > 2500) parts.splice(0, parts.length - 2500);
      const load = Math.min(160, (mode.rate * (mode.kind === 'normal' ? 1 : pass() * 0.92 + 0.08 * 1)) / (c.capacity || 100) * 100);
      ctx.fillStyle = load > 100 ? css('--bad') : css('--ok'); ctx.fillRect(tx, simH / 2 - 34, 46, 68); ctx.fillStyle = '#fff'; ctx.font = 'bold 11px system-ui'; ctx.fillText('TARGET', tx + 2, simH / 2 + 4);
      if (t > 250) { hist.push(load); t = 0; if (hist.length > 60) hist.shift(); }
      ctx.strokeStyle = css('--muted'); ctx.beginPath(); const cy = H - 4, cap = cy - chartH * (100 / 160); ctx.moveTo(0, cap); ctx.lineTo(W, cap); ctx.stroke(); ctx.fillStyle = css('--muted'); ctx.font = '10px system-ui'; ctx.fillText('capacity', 4, cap - 3); ctx.fillText('load at target (last 15 s)', 4, H - chartH - 2);
      ctx.strokeStyle = css('--warn'); ctx.lineWidth = 2; ctx.beginPath(); hist.forEach((h, i) => { const X = i * W / 59, Y = cy - chartH * h / 160; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke(); ctx.lineWidth = 1;
      meter.style.width = Math.min(100, load / 1.6) + '%'; meter.className = load > 100 ? 'over' : '';
      det.innerHTML = `<b>${esc(mode.label)}</b>: target load ${Math.round(load)}% of capacity${load > 100 ? ' - <span class="bad">service degraded</span>' : ' - <span class="good">service OK</span>'}${on.size ? ` - mitigations: ${[...on].map(id => esc(mits.find(m => m.id === id).label)).join(', ')}` : ''}`;
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
  }

  // ---------- timeline ----------
  function timeline(el, v) {
    const ev = v.config.events || [];
    const body = frame(el, v, `<ol class="tl">${ev.map((e, i) => `<li class="sev-${esc(e.severity || 'low')}" data-i="${i}" tabindex="0"><span class="tl-t">${esc(e.t)}</span><span class="tl-l">${esc(e.label)}</span>${e.tag ? `<span class="tag">${esc(e.tag)}</span>` : ''}<div class="tl-d" hidden>${esc(e.detail || '')}</div></li>`).join('')}</ol><div class="row"><button class="btn" data-a="play">Play timeline</button></div>`);
    body.querySelectorAll('.tl li').forEach(li => { const tog = () => { const d = li.querySelector('.tl-d'); d.hidden = !d.hidden; }; li.onclick = tog; li.onkeydown = e => { if (e.key === 'Enter') tog(); }; });
    body.querySelector('[data-a=play]').onclick = () => { const lis = [...body.querySelectorAll('.tl li')]; lis.forEach(l => l.classList.remove('lit')); lis.forEach((l, i) => setTimeout(() => { l.classList.add('lit'); l.querySelector('.tl-d').hidden = false; }, reduced() ? 0 : i * 700)); };
  }

  // ---------- chart: bar / line SVG with legend toggles, threshold, annotations ----------
  function chartSVG(c, hidden = new Set()) {
    const W = 640, H = 260, L = 56, R = 16, T = 16, B = 46, iw = W - L - R, ih = H - T - B;
    const series = (c.series || []).filter((s, i) => !hidden.has(i));
    const all = series.flatMap(s => s.values).concat(c.threshold ? [c.threshold.value] : []);
    const log = !!c.log, max = Math.max(1, ...all);
    const yv = v => log ? (v <= 0 ? 0 : Math.log10(v) / Math.log10(max)) : v / max;
    const X = c.xLabels || [], n = X.length, bandW = iw / n;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${esc(c.yLabel || 'chart')}">`;
    for (let g = 0; g <= 4; g++) { const y = T + ih - ih * g / 4; const val = log ? Math.round(Math.pow(10, Math.log10(max) * g / 4)) : Math.round(max * g / 4); s += `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" class="grid"/><text x="${L - 6}" y="${y + 4}" class="axis" text-anchor="end">${val.toLocaleString()}</text>`; }
    X.forEach((x, i) => s += `<text x="${L + bandW * i + bandW / 2}" y="${H - B + 16}" class="axis" text-anchor="middle">${esc(x)}</text>`);
    if (c.yLabel) s += `<text x="12" y="${T + ih / 2}" class="axis" transform="rotate(-90 12 ${T + ih / 2})" text-anchor="middle">${esc(c.yLabel)}${log ? ' (log)' : ''}</text>`;
    const visIdx = (c.series || []).map((_, i) => i).filter(i => !hidden.has(i));
    visIdx.forEach((si, k) => {
      const sr = c.series[si], col = PALETTE[si % PALETTE.length];
      if (c.type === 'line') {
        const pts = sr.values.map((v, i) => `${L + bandW * i + bandW / 2},${T + ih - ih * yv(v)}`);
        s += `<polyline points="${pts.join(' ')}" fill="none" stroke="${col}" stroke-width="2.5"/>`;
        sr.values.forEach((v, i) => s += `<circle cx="${L + bandW * i + bandW / 2}" cy="${T + ih - ih * yv(v)}" r="3.5" fill="${col}"><title>${esc(sr.name)} @ ${esc(X[i])}: ${v.toLocaleString()}</title></circle>`);
      } else {
        const bw = bandW * 0.8 / visIdx.length;
        sr.values.forEach((v, i) => { const h = ih * yv(v); s += `<rect x="${L + bandW * i + bandW * 0.1 + k * bw}" y="${T + ih - h}" width="${bw - 2}" height="${h}" fill="${col}" rx="3"><title>${esc(sr.name)} - ${esc(X[i])}: ${v.toLocaleString()}</title></rect>`; });
      }
    });
    if (c.threshold) { const y = T + ih - ih * yv(c.threshold.value); s += `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" class="thresh"/><text x="${W - R}" y="${y - 5}" class="axis" text-anchor="end">${esc(c.threshold.label || 'threshold')}</text>`; }
    (c.annotations || []).forEach(a => { const x = L + bandW * a.x + bandW / 2; s += `<line x1="${x}" x2="${x}" y1="${T}" y2="${T + ih}" class="annot"/><text x="${x + 4}" y="${T + 12}" class="axis annot-t">${esc(a.label)}</text>`; });
    return s + '</svg>';
  }
  function chart(el, v) {
    const c = v.config, hidden = new Set();
    const body = frame(el, v, `<div class="chart-wrap">${chartSVG(c)}</div><div class="legend">${(c.series || []).map((s, i) => `<button class="chip on" data-i="${i}" aria-pressed="true"><i style="background:${PALETTE[i % PALETTE.length]}"></i>${esc(s.name)}</button>`).join('')}</div>`);
    body.querySelectorAll('.legend .chip').forEach(b => b.onclick = () => { const i = +b.dataset.i; hidden.has(i) ? hidden.delete(i) : hidden.add(i); if (hidden.size === c.series.length) hidden.delete(i); b.classList.toggle('on', !hidden.has(i)); b.setAttribute('aria-pressed', !hidden.has(i)); body.querySelector('.chart-wrap').innerHTML = chartSVG(c, hidden); });
  }

  // ---------- heatmap: likelihood x impact ----------
  function heatmap(el, v) {
    const c = v.config, N = 5, cell = 56, L = 70, T = 10, W = L + N * cell + 10, H = T + N * cell + 40;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="heat">`;
    for (let x = 1; x <= N; x++) for (let y = 1; y <= N; y++) { const r = x * y, col = r >= 15 ? 'var(--bad)' : r >= 8 ? 'var(--warn)' : 'var(--ok)'; s += `<rect x="${L + (x - 1) * cell}" y="${T + (N - y) * cell}" width="${cell - 3}" height="${cell - 3}" rx="6" fill="${col}" opacity="0.35"/>`; }
    (c.items || []).forEach((it, i) => { const cx = L + (it.x - 0.5) * cell, cy = T + (N - it.y + 0.5) * cell + ((i % 2) * 10 - 5); s += `<g class="hitem" tabindex="0"><circle cx="${cx}" cy="${cy}" r="9" fill="var(--accent)"/><text x="${cx}" y="${cy + 4}" class="hnum">${i + 1}</text></g>`; });
    s += `<text x="${L + N * cell / 2}" y="${H - 6}" class="axis" text-anchor="middle">${esc(c.xLabel || 'Likelihood')} &rarr;</text><text x="16" y="${T + N * cell / 2}" class="axis" transform="rotate(-90 16 ${T + N * cell / 2})" text-anchor="middle">${esc(c.yLabel || 'Impact')} &rarr;</text></svg>`;
    frame(el, v, `<div class="heat-wrap">${s}<ol class="hlist">${(c.items || []).map(it => `<li>${esc(it.label)} <small class="muted">(L${it.x} x I${it.y} = ${it.x * it.y})</small></li>`).join('')}</ol></div>`);
  }

  // ---------- attackpath: chain + toggleable controls ----------
  function attackpath(el, v) {
    const c = v.config, on = new Set();
    const body = frame(el, v, `<div class="chain"></div><div class="chips">${(c.controls || []).map(k => `<button class="chip toggle" data-id="${esc(k.id)}" aria-pressed="false">${esc(k.label)}</button>`).join('')}</div><div class="detail muted">Toggle controls to see where the chain is ${c.controls && c.controls.every(k => k.detectOnly) ? 'detected' : 'broken'}.</div>`);
    const draw = () => {
      const hit = new Map(); on.forEach(id => { const k = c.controls.find(x => x.id === id); (k.breaks || []).forEach(s => hit.set(s, k)); });
      let broken = false;
      body.querySelector('.chain').innerHTML = c.steps.map((s, i) => { const k = hit.get(s.id); const blocked = k && !k.detectOnly; const cls = blocked ? 'blocked' : k ? 'detected' : broken ? 'dim' : ''; if (blocked) broken = true; return `${i ? '<span class="arrow">&rarr;</span>' : ''}<div class="step ${cls}"><b>${esc(s.label)}</b><small>${esc(s.tactic || '')}${s.technique ? ' · ' + esc(s.technique) : ''}</small>${k ? `<em>${k.detectOnly ? 'Detected' : 'Blocked'}: ${esc(k.label)}</em>` : ''}</div>`; }).join('');
      const last = [...on].map(id => c.controls.find(x => x.id === id)).pop();
      if (last) body.querySelector('.detail').innerHTML = `<b>${esc(last.label)}</b>: ${esc(last.note || '')}`;
    };
    body.querySelectorAll('.chip').forEach(b => b.onclick = () => { const id = b.dataset.id; on.has(id) ? on.delete(id) : on.add(id); b.classList.toggle('on'); b.setAttribute('aria-pressed', on.has(id)); draw(); });
    draw();
  }

  // ---------- pipeline: CI/CD stages with gates ----------
  function pipeline(el, v) {
    const c = v.config;
    const body = frame(el, v, `<div class="chain pipe">${c.stages.map((s, i) => `${i ? '<span class="arrow">&rarr;</span>' : ''}<div class="step" data-i="${i}"><b>${esc(s.label)}</b><small>${esc(s.tools || '')}</small>${s.gate ? '<em>gate</em>' : ''}</div>`).join('')}</div><div class="row"><button class="btn" data-a="good">Run clean commit</button><button class="btn" data-a="bad">Run vulnerable commit</button></div><div class="detail muted"></div>`);
    const run = bad => { const st = [...body.querySelectorAll('.step')]; st.forEach(x => x.className = 'step'); let stop = -1; c.stages.forEach((s, i) => { if (stop >= 0) return; setTimeout(() => { if (bad && s.gate && s.catches) { st[i].classList.add('blocked'); body.querySelector('.detail').innerHTML = `<b>Blocked at ${esc(s.label)}:</b> ${esc(s.failNote || '')}`; } else st[i].classList.add('passed'); }, reduced() ? 0 : i * 500); if (bad && s.gate && s.catches) stop = i; }); if (!bad) setTimeout(() => body.querySelector('.detail').textContent = 'All stages passed - deployed.', reduced() ? 0 : c.stages.length * 500); };
    body.querySelector('[data-a=good]').onclick = () => run(false); body.querySelector('[data-a=bad]').onclick = () => run(true);
  }

  // ---------- layers (pyramid), compare (cards), text ----------
  function layers(el, v) {
    const c = v.config, n = c.layers.length;
    const body = frame(el, v, `<div class="pyr">${c.topLabel ? `<small class="muted">${esc(c.topLabel)}</small>` : ''}${c.layers.map((l, i) => `<button class="pyr-l" style="width:${40 + 60 * (i + 1) / n}%" data-i="${i}">${esc(l.label)}</button>`).join('')}${c.bottomLabel ? `<small class="muted">${esc(c.bottomLabel)}</small>` : ''}</div><div class="detail muted">Tap a layer.</div>`);
    body.querySelectorAll('.pyr-l').forEach(b => b.onclick = () => { body.querySelectorAll('.pyr-l').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); const l = c.layers[+b.dataset.i]; body.querySelector('.detail').innerHTML = `<b>${esc(l.label)}</b>: ${esc(l.note || '')}`; });
  }
  function compare(el, v) {
    frame(el, v, `<div class="cmp">${v.config.columns.map(col => `<div class="cmp-c"><h4>${esc(col.title)}</h4><ul>${(col.points || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul>${col.example ? `<p><small>Example</small><br><code>${esc(col.example)}</code></p>` : ''}${col.mitigation ? `<p><small>Mitigation</small><br>${esc(col.mitigation)}</p>` : ''}</div>`).join('')}</div>`);
  }
  function text(el, v) { frame(el, v, `<pre class="ascii">${esc(v.config.text)}</pre>`); }

  const COMPONENTS = { flow, sequence, traffic, timeline, chart, heatmap, attackpath, pipeline, layers, compare, text };
  function render(el, v) {
    const fn = COMPONENTS[v.component];
    if (!fn) { el.innerHTML = `<div class="panel warn">Unknown visual component "${esc(v.component)}".</div>`; return; }
    try { fn(el, v); } catch (e) { console.error(e); el.innerHTML = `<div class="panel warn">Visual "${esc(v.title)}" failed to render: ${esc(e.message)}</div>`; }
  }
  window.CAVisuals = { render, flowSVG, chartSVG, components: Object.keys(COMPONENTS), esc };
})();
