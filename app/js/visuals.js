/* Cyber Academy visual component library.
 * Config-driven, app-owned SVG/HTML/Canvas. No dependencies. Simulations are illustrative only.
 * Usage: CAVisuals.render(containerEl, {component, title, caption, teaches, config})
 * Components: flow, sequence, traffic, timeline, chart, heatmap, attackpath, pipeline, layers, compare, text
 * Readability (see DECISIONS.md): body 16px, labels >=14px, line-height 1.5.
 * Below 720px, step flows stack and connectors point down. At 720px and up they run
 * left to right and wrap onto another row when they run out of width.
 * Spec: schema/visual-components.md
 */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PALETTE = ['var(--accent)', 'var(--warn)', 'var(--ok)', 'var(--bad)', '#7c6bb5', '#c45b8a'];
  const PLACEHOLDER = '<p>Select a step to read what it does. Arrow keys move between steps.</p>';
  let uid = 0;

  function wrapLines(text, maxChars) {
    const max = Math.max(4, maxChars | 0);
    const words = String(text ?? '').split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = '';
    const take = w => {
      if (w.length > max) {
        if (cur) { lines.push(cur); cur = ''; }
        for (let i = 0; i < w.length; i += max) lines.push(w.slice(i, i + max));
        return;
      }
      const next = cur ? cur + ' ' + w : w;
      if (cur && next.length > max) { lines.push(cur); cur = w; }
      else cur = next;
    };
    words.forEach(take);
    if (cur) lines.push(cur);
    return (lines.length ? lines : ['']).slice(0, 5);
  }
  function arrow() {
    return `<span class="arrow" data-connector aria-hidden="true"><span class="dir-right">→</span><span class="dir-down">↓</span></span>`;
  }
  function orderedNodes(nodes, edges) {
    const by = Object.fromEntries((nodes || []).map(n => [n.id, n]));
    const incoming = new Set((edges || []).map(e => e.target));
    const next = new Map();
    (edges || []).forEach(e => { if (!next.has(e.source)) next.set(e.source, e.target); });
    let cur = (nodes || []).find(n => !incoming.has(n.id)) || (nodes || [])[0];
    const out = [], used = new Set();
    while (cur && !used.has(cur.id)) { used.add(cur.id); out.push(cur); cur = by[next.get(cur.id)]; }
    (nodes || []).forEach(n => { if (!used.has(n.id)) out.push(n); });
    return out;
  }
  function isSpl(v) {
    const c = v.config || {};
    if (c.layout === 'spl' || c.variant === 'spl') return true;
    if (v.component !== 'flow') return false;
    if (/\bspl\b/i.test(v.title || '')) return true;
    const nodes = c.nodes || [];
    return nodes.length >= 2 && nodes.every(n => /[=|]/.test(n.label || ''));
  }
  function layerNodes(nodes, edges) {
    const list = nodes || [];
    const by = Object.fromEntries(list.map(n => [n.id, n]));
    const adj = new Map(list.map(n => [n.id, []]));
    const indeg = new Map(list.map(n => [n.id, 0]));
    (edges || []).forEach(e => {
      if (!adj.has(e.source) || !indeg.has(e.target)) return;
      adj.get(e.source).push(e.target);
      indeg.set(e.target, indeg.get(e.target) + 1);
    });
    const left = new Map(indeg);
    const q = list.map(n => n.id).filter(id => left.get(id) === 0);
    const layer = new Map();
    const seen = new Set();
    while (q.length) {
      const id = q.shift();
      if (seen.has(id)) continue;
      seen.add(id);
      const preds = (edges || []).filter(e => e.target === id && layer.has(e.source)).map(e => layer.get(e.source));
      layer.set(id, preds.length ? Math.max(...preds) + 1 : 0);
      (adj.get(id) || []).forEach(t => { left.set(t, left.get(t) - 1); if (left.get(t) <= 0) q.push(t); });
    }
    if (seen.size < list.length) return orderedNodes(list, edges).map(n => [n]);
    const max = Math.max(0, ...layer.values(), 0);
    const layers = Array.from({ length: max + 1 }, () => []);
    [...list].sort((a, b) => layer.get(a.id) - layer.get(b.id) || (a.y || 0) - (b.y || 0) || (a.x || 0) - (b.x || 0))
      .forEach(n => layers[layer.get(n.id)].push(n));
    return layers.filter(l => l.length);
  }
  function joinMeta(a, b, edges) {
    const A = new Set(a.map(n => n.id)), B = new Set(b.map(n => n.id));
    const labels = [];
    let animate = false;
    (edges || []).forEach(e => {
      if (!A.has(e.source) || !B.has(e.target)) return;
      if (e.animate) animate = true;
      if (e.label && !labels.includes(e.label)) labels.push(e.label);
    });
    return { label: labels.join(' · '), animate };
  }

  function frame(el, v) {
    const id = 'vz' + (++uid);
    const title = v.title || 'Visual';
    el.innerHTML = `<figure class="viz">
      <figcaption>
        <div class="viz-head"><b class="viz-title" id="${id}t">${esc(title)}</b><button type="button" class="btn viz-expand" aria-haspopup="dialog" aria-expanded="false" aria-controls="${id}d">Expand</button></div>
        ${v.teaches ? `<p class="teaches">Teaches: ${esc(v.teaches)}</p>` : ''}
      </figcaption>
      <div class="viz-stage"><div class="viz-body"></div><div class="detail" role="status" aria-live="polite">${PLACEHOLDER}</div></div>
      ${v.caption ? `<p class="viz-cap">${esc(v.caption)}</p>` : ''}
    </figure><dialog class="viz-dialog" id="${id}d" aria-modal="true" aria-label="${esc(title)}"></dialog>`;
    const fig = el.querySelector('.viz');
    const stage = el.querySelector('.viz-stage');
    const dialog = el.querySelector('dialog');
    const btn = el.querySelector('.viz-expand');
    const detail = el.querySelector('.detail');
    const restore = () => {
      const cap = fig.querySelector('.viz-cap');
      if (stage.parentElement !== fig) (cap ? fig.insertBefore(stage, cap) : fig.appendChild(stage));
      btn.setAttribute('aria-expanded', 'false');
    };
    dialog.addEventListener('close', () => { restore(); if (el.isConnected) btn.focus(); });
    dialog.addEventListener('cancel', e => { e.preventDefault(); if (dialog.open && dialog.close) dialog.close(); else { dialog.removeAttribute('open'); restore(); btn.focus(); } });
    dialog.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const f = [...dialog.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(n => !n.disabled && n.getClientRects().length);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    btn.addEventListener('click', () => {
      dialog.innerHTML = `<div class="viz-dialog-bar"><b>${esc(title)}</b><button type="button" class="btn viz-close">Close</button></div><div class="viz-dialog-host"></div>`;
      dialog.querySelector('.viz-dialog-host').appendChild(stage);
      const closeBtn = dialog.querySelector('.viz-close');
      closeBtn.addEventListener('click', () => {
        if (typeof dialog.close === 'function' && dialog.open) dialog.close();
        else { dialog.removeAttribute('open'); dialog.dispatchEvent(new Event('close')); }
      });
      try { dialog.showModal(); }
      catch (err) { dialog.setAttribute('open', ''); }
      btn.setAttribute('aria-expanded', 'true');
      closeBtn.focus();
    });
    return { body: el.querySelector('.viz-body'), detail, setDetail: html => { detail.innerHTML = html; }, root: el };
  }
  function bindSteps(scope, detail, textFor) {
    const pick = el => {
      if (!el) return;
      scope.querySelectorAll('[data-step]').forEach(x => { x.classList.remove('sel'); x.removeAttribute('aria-current'); });
      el.classList.add('sel');
      el.setAttribute('aria-current', 'step');
      const html = textFor(el);
      if (html) detail.innerHTML = html;
    };
    scope.addEventListener('click', e => { const el = e.target.closest && e.target.closest('[data-step]'); if (el && scope.contains(el)) pick(el); });
    scope.addEventListener('mouseover', e => { const el = e.target.closest && e.target.closest('[data-step]'); if (el && scope.contains(el)) pick(el); });
    scope.addEventListener('keydown', e => {
      const cur = e.target.closest && e.target.closest('[data-step]');
      if (!cur || !scope.contains(cur)) return;
      const steps = [...scope.querySelectorAll('[data-step]')];
      const i = steps.indexOf(cur);
      if ((e.key === 'Enter' || e.key === ' ') && cur.tagName !== 'BUTTON') { e.preventDefault(); pick(cur); return; }
      let n = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = steps[Math.min(steps.length - 1, i + 1)];
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = steps[Math.max(0, i - 1)];
      if (n && n !== cur) { e.preventDefault(); n.focus(); pick(n); }
    });
    return pick;
  }
  function watchSize(el, fn) {
    let queued = false;
    const ro = new ResizeObserver(() => {
      if (!el.isConnected) { ro.disconnect(); return; }
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; if (el.isConnected) fn(); });
    });
    ro.observe(el);
    fn();
  }
  // Wrapped chains: same gap between rows as between columns, hide a connector
  // that would dangle at the end of a row, and give cards on one row one height.
  function fitChain(chain) {
    if (!chain || chain.dataset.fitting === '1') return;
    const steps = [...chain.querySelectorAll(':scope > .step')];
    const arrowBefore = i => {
      let a = steps[i] && steps[i].previousElementSibling;
      while (a && a.classList.contains('wrap-cue')) a = a.previousElementSibling;
      return a && a.classList.contains('arrow') ? a : null;
    };
    const wide = window.matchMedia('(min-width:720px)').matches;
    const resetArrows = () => {
      for (let i = 1; i < steps.length; i++) {
        const a = arrowBefore(i);
        if (!a) continue;
        a.classList.remove('is-wrap', 'is-ready');
        a.style.cssText = '';
      }
    };
    const dropCues = () => chain.querySelectorAll(':scope > .wrap-cue').forEach(el => el.remove());
    if (!wide || steps.length < 2) {
      chain.classList.remove('is-grid');
      chain.style.removeProperty('--chain-cols');
      steps.forEach(s => { s.classList.remove('row-end'); s.style.minHeight = ''; });
      resetArrows();
      dropCues();
      return;
    }
    chain.dataset.fitting = '1';
    const gap = 40;
    const widthNow = Math.round(chain.clientWidth);
    const cols = Math.max(1, Math.min(steps.length, Math.floor((widthNow + gap) / (240 + gap)) || 1));
    const layoutKey = widthNow + 'x' + cols;
    if (chain.dataset.layout !== layoutKey) {
      chain.dataset.layout = layoutKey;
      steps.forEach(s => { s.style.minHeight = ''; });
    }
    chain.style.setProperty('--chain-cols', String(cols));
    chain.classList.add('is-grid');
    const wanted = [];
    steps.forEach((s, i) => {
      const rowEnd = i % cols === cols - 1 && i !== steps.length - 1;
      s.classList.toggle('row-end', rowEnd);
      if (rowEnd) wanted.push(String(i + 2));
    });
    const cues = [...chain.querySelectorAll(':scope > .wrap-cue')];
    const cuesMatch = cues.length === wanted.length && cues.every((c, n) => c.dataset.next === wanted[n]);
    if (!cuesMatch) {
      dropCues();
      wanted.forEach(next => {
        const cue = document.createElement('p');
        cue.className = 'wrap-cue';
        cue.dataset.next = next;
        cue.textContent = '↩ continues at step ' + next;
        const arrow = arrowBefore(+next - 1);
        (arrow || steps[+next - 2]).after(cue);
      });
    }
    resetArrows();
    const host = chain.getBoundingClientRect();
    const place = [];
    for (let i = 1; i < steps.length; i++) {
      const a = arrowBefore(i);
      if (!a) continue;
      const prev = steps[i - 1].getBoundingClientRect();
      const cur = steps[i].getBoundingClientRect();
      if (Math.abs(prev.top - cur.top) > 3) { a.classList.add('is-wrap'); continue; }
      const top = prev.top - host.top + prev.height / 2 - 12;
      const left = prev.right - host.left;
      const width = Math.max(24, cur.left - prev.right);
      place.push({ a, top, left, width });
    }
    place.forEach(({ a, top, left, width }) => {
      a.classList.add('is-ready');
      a.style.left = left + 'px';
      a.style.top = top + 'px';
      a.style.width = width + 'px';
    });
    const groups = new Map();
    steps.forEach(s => {
      const t = Math.round(s.getBoundingClientRect().top);
      if (!groups.has(t)) groups.set(t, []);
      groups.get(t).push(s);
    });
    groups.forEach(list => {
      if (list.length < 2) return;
      const h = Math.ceil(Math.max(...list.map(s => s.getBoundingClientRect().height)));
      list.forEach(s => { if (s.style.minHeight !== h + 'px') s.style.minHeight = h + 'px'; });
    });
    chain.dataset.fitting = '';
  }
  function watchChain(chain) {
    if (!chain) return;
    watchSize(chain, () => fitChain(chain));
  }

  // Assessment diagrams still use author x,y. Interactive lessons use layoutFlow.
  function flowSVG(cfg, opts = {}) {
    const W = cfg.width || 640, H = cfg.height || 300, id = 'f' + (++uid);
    const nodes = Object.fromEntries((cfg.nodes || []).map(n => [n.id, n]));
    const bw = n => Math.max(112, Math.min(168, (String(n.label || '').length * 8) + 36));
    const bh = n => n.sub ? 64 : 48;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="flow" role="img" aria-label="${esc(cfg.ariaLabel || 'diagram')}"><defs><marker id="${id}a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--muted)"/></marker></defs>`;
    (cfg.edges || []).forEach((e, i) => {
      const a = nodes[e.source], b = nodes[e.target]; if (!a || !b) return;
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      const ox = dx / len, oy = dy / len;
      const pad = n => Math.min(bw(n) / 2 / (Math.abs(ox) || 1e-6), bh(n) / 2 / (Math.abs(oy) || 1e-6)) + 6;
      const x1 = a.x + ox * pad(a), y1 = a.y + oy * pad(a), x2 = b.x - ox * pad(b), y2 = b.y - oy * pad(b);
      const pid = `${id}e${i}`;
      s += `<path id="${pid}" d="M${x1},${y1} L${x2},${y2}" class="edge" marker-end="url(#${id}a)"/>`;
      if (e.label) s += `<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 8}" class="elabel">${esc(e.label)}</text>`;
      if (e.animate && !reduced() && !opts.static) s += `<circle r="4" class="packet"><animateMotion dur="${e.duration || 2.4}s" repeatCount="indefinite"><mpath href="#${pid}"/></animateMotion></circle>`;
    });
    (cfg.nodes || []).forEach(n => {
      const w = bw(n), h = bh(n);
      const label = n.blank ? (opts.blankLabel ? opts.blankLabel(n) : '?') : n.label;
      s += `<g class="node${n.blank ? ' blank' : ''}"><rect x="${n.x - w / 2}" y="${n.y - h / 2}" width="${w}" height="${h}" rx="12"/><text x="${n.x}" y="${n.y + (n.sub && !n.blank ? -6 : 5)}" class="nlabel">${esc(label)}</text>${n.sub && !n.blank ? `<text x="${n.x}" y="${n.y + 16}" class="nsub">${esc(n.sub)}</text>` : ''}</g>`;
    });
    return s + '</svg>';
  }

  function boxOf(n, x, y, w) {
    const lines = wrapLines(n.blank ? '?' : n.label, Math.max(6, Math.floor((w - 40) / 10)));
    const subs = n.sub && !n.blank ? wrapLines(n.sub, Math.max(6, Math.floor((w - 40) / 9))) : [];
    const h = 16 + lines.length * 22 + (subs.length ? 8 + subs.length * 20 : 0) + 16;
    return { n, x, y, w, h, lines, subs };
  }
  function layoutFlow(cfg, width, vertical) {
    const nodes = cfg.nodes || [], edges = cfg.edges || [];
    const layers = layerNodes(nodes, edges);
    const boxes = [], joins = [];
    if (!layers.length) return { boxes, joins, width, height: 80, vertical };
    if (vertical) {
      let y = 8;
      const w = Math.max(160, width - 8);
      layers.forEach((layer, li) => {
        layer.forEach(n => { const b = boxOf(n, 4, y, w); boxes.push(b); y += b.h + 8; });
        if (li < layers.length - 1) {
          const meta = joinMeta(layer, layers[li + 1], edges);
          const y1 = y;
          y += 36;
          joins.push({ x1: width / 2, y1, x2: width / 2, y2: y - 6, down: true, ...meta });
        }
      });
      return { boxes, joins, width, height: y + 12, vertical: true };
    }
    const gutter = 48;
    const avail = Math.max(200, width - 8);
    let colW = 210;
    let per = Math.max(1, Math.floor((avail + gutter) / (colW + gutter)));
    colW = Math.max(168, Math.min(240, Math.floor((avail - gutter * (per - 1)) / per)));
    per = Math.max(1, Math.floor((avail + gutter) / (colW + gutter)));
    let y = 8, rowMax = 0;
    const geom = [];
    layers.forEach((layer, li) => {
      const col = li % per;
      if (col === 0 && li) { y += rowMax + gutter - 8; rowMax = 0; }
      const x = 4 + col * (colW + gutter);
      let ly = 0;
      const mine = [];
      layer.forEach(n => { const b = boxOf(n, x, y + ly, colW); boxes.push(b); mine.push(b); ly += b.h + 8; });
      rowMax = Math.max(rowMax, ly);
      geom.push({ li, col, x, y, w: colW, h: ly, mine });
    });
    const byRow = new Map();
    geom.forEach(g => { if (!byRow.has(g.y)) byRow.set(g.y, []); byRow.get(g.y).push(g); });
    byRow.forEach(group => {
      const singles = group.filter(g => g.mine.length === 1);
      if (singles.length < 2) return;
      const h = Math.max(...singles.map(g => g.mine[0].h));
      singles.forEach(g => { g.mine[0].h = h; g.h = h + 8; });
    });
    for (let li = 0; li < geom.length - 1; li++) {
      const a = geom[li], b = geom[li + 1], meta = joinMeta(layers[li], layers[li + 1], edges);
      if (b.col === 0) joins.push({ x1: a.x + a.w / 2, y1: a.y + a.h, x2: b.x + b.w / 2, y2: b.y - 4, down: true, ...meta });
      else joins.push({ x1: a.x + a.w + 4, y1: a.y + a.h / 2, x2: b.x - 4, y2: b.y + b.h / 2, down: false, ...meta });
    }
    return { boxes, joins, width, height: y + rowMax + 16, vertical: false };
  }
  function flowDiagramSVG(model) {
    const id = 'fd' + (++uid);
    const { boxes, joins, width, height, vertical } = model;
    let s = `<svg class="flow" data-dir="${vertical ? 'down' : 'right'}" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="group" aria-label="Diagram"><defs><marker id="${id}a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--muted)"/></marker></defs>`;
    joins.forEach((j, i) => {
      const pid = `${id}p${i}`;
      s += `<path id="${pid}" d="M${j.x1.toFixed(1)},${j.y1.toFixed(1)} L${j.x2.toFixed(1)},${j.y2.toFixed(1)}" class="edge" marker-end="url(#${id}a)"/>`;
      if (j.label && j.label.length <= 16) {
        const mx = (j.x1 + j.x2) / 2, my = (j.y1 + j.y2) / 2;
        const half = j.label.length * 4.5;
        if (mx - half > 6 && mx + half < width - 6 && my > 18 && my < height - 10) s += `<text class="elabel" x="${mx.toFixed(1)}" y="${(my - 8).toFixed(1)}">${esc(j.label)}</text>`;
      }
      if (j.animate && !reduced()) s += `<circle r="5" class="packet"><animateMotion dur="2.4s" repeatCount="indefinite"><mpath href="#${pid}"/></animateMotion></circle>`;
    });
    boxes.forEach((b, i) => {
      const n = b.n;
      s += `<g class="node${n.detail ? ' tappable' : ''}" data-step="${i}" data-id="${esc(n.id)}" tabindex="0" role="button" aria-label="${esc(n.label)}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="14"/>`;
      let ty = b.y + 24;
      b.lines.forEach(ln => { s += `<text class="nlabel" x="${b.x + b.w / 2}" y="${ty}">${esc(ln)}</text>`; ty += 22; });
      if (b.subs.length) ty += 4;
      b.subs.forEach(ln => { s += `<text class="nsub" x="${b.x + b.w / 2}" y="${ty}">${esc(ln)}</text>`; ty += 20; });
      s += '</g>';
    });
    return s + '</svg>';
  }
  function splPipeline(el, v) {
    const ui = frame(el, v);
    const nodes = orderedNodes(v.config.nodes || [], v.config.edges || []);
    ui.body.innerHTML = `<div class="chain pipe spl" role="list">${nodes.map((n, i) => `${i ? arrow('pipe') : ''}<button type="button" class="step spl-step" data-step="${i}" data-id="${esc(n.id)}"><span class="step-no">${i + 1}</span><code class="code-chip">${esc(n.label)}</code>${n.sub ? `<span class="step-plain">${esc(n.sub)}</span>` : ''}</button>`).join('')}</div>`;
    watchChain(ui.body.querySelector('.chain'));
    bindSteps(ui.body, ui.detail, elx => {
      const n = nodes[+elx.dataset.step];
      if (!n) return '';
      return `<p><span class="step-no">${+elx.dataset.step + 1}</span> <code class="code-chip">${esc(n.label)}</code></p><p>${esc(n.detail || n.sub || 'This command receives the rows from the previous step.')}</p>`;
    });
  }
  function flow(el, v) {
    if (isSpl(v)) { splPipeline(el, v); return; }
    const ui = frame(el, v);
    ui.body.innerHTML = '<div class="flow-host"></div>';
    const host = ui.body.querySelector('.flow-host');
    const nodes = v.config.nodes || [];
    let sig = '';
    const paint = () => {
      const w = Math.max(280, Math.round(host.clientWidth || ui.body.clientWidth || 320));
      const vertical = w < 720;
      const key = (vertical ? 'v' : 'h') + w;
      if (key === sig && host.querySelector('svg')) return;
      sig = key;
      host.innerHTML = flowDiagramSVG(layoutFlow(v.config, w, vertical));
    };
    watchSize(host, paint);
    bindSteps(host, ui.detail, elx => {
      const n = nodes.find(x => x.id === elx.dataset.id);
      if (!n) return '';
      const extra = [n.sub, n.detail].filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('');
      return `<p><b>${esc(n.label)}</b></p>${extra || '<p>This is one stage of the path.</p>'}`;
    });
  }

  function sequence(el, v) {
    const ui = frame(el, v);
    const c = v.config || {}, actors = c.actors || [], steps = c.steps || [];
    ui.body.innerHTML = `<div class="seq-actors">${actors.map(a => `<span>${esc(a)}</span>`).join('')}</div><div class="chain seq-chain">${steps.map((s, i) => `${i ? arrow() : ''}<button type="button" class="step seq-step" data-step="${i}"><span class="step-no">${i + 1}</span><span class="seq-route"><b>${esc(s.from)}</b> <span aria-hidden="true">→</span> <b>${esc(s.to)}</b></span><span class="seq-label">${esc(s.label)}</span></button>`).join('')}</div><div class="row"><button type="button" class="btn" data-a="prev">Back</button><button type="button" class="btn primary" data-a="next">Next step</button><button type="button" class="btn" data-a="all">Show all</button></div>`;
    let cur = -1;
    const btns = () => [...ui.body.querySelectorAll('.seq-step')];
    const show = i => {
      cur = i;
      btns().forEach((b, idx) => b.classList.toggle('sel', idx === i));
      const s = steps[i];
      ui.setDetail(s ? `<p><b>Step ${i + 1}: ${esc(s.label)}</b></p><p>${esc(s.note || (s.from + ' to ' + s.to))}</p>` : '<p>Press Next to walk through the sequence.</p>');
    };
    bindSteps(ui.body, ui.detail, elx => { const s = steps[+elx.dataset.step]; cur = +elx.dataset.step; return s ? `<p><b>Step ${cur + 1}: ${esc(s.label)}</b></p><p>${esc(s.note || (s.from + ' to ' + s.to))}</p>` : ''; });
    ui.body.querySelector('[data-a=next]').onclick = () => show(Math.min(steps.length - 1, cur + 1));
    ui.body.querySelector('[data-a=prev]').onclick = () => show(Math.max(-1, cur - 1));
    ui.body.querySelector('[data-a=all]').onclick = () => show(steps.length - 1);
    watchChain(ui.body.querySelector('.chain'));
    show(-1);
  }

  function traffic(el, v) {
    const c = v.config || {}, modes = c.modes || [], mits = c.mitigations || [];
    const ui = frame(el, v);
    ui.body.innerHTML = `<div class="small">Attack</div><div class="chips" data-g="mode">${modes.map((m, i) => `<button type="button" class="chip${i === 0 ? ' on' : ''}" data-step="${i}" data-id="${esc(m.id)}">${esc(m.label)}</button>`).join('')}</div>
      <div class="small">Mitigations (toggle)</div><div class="chips" data-g="mit">${mits.map(m => `<button type="button" class="chip toggle" data-id="${esc(m.id)}" aria-pressed="false">${esc(m.label)}</button>`).join('')}</div>
      <canvas class="sim" aria-label="Traffic simulation"></canvas>
      <div class="meter"><span></span></div>
      <p class="sim-note">Simulation. Illustrative only. No real traffic is generated.</p>`;
    const cv = ui.body.querySelector('canvas'), ctx = cv.getContext('2d');
    const meter = ui.body.querySelector('.meter span');
    let mode = modes[0] || { id: 'n', label: 'Normal', kind: 'normal', sources: 4, rate: 10 };
    const on = new Set();
    let parts = [], hist = [], t = 0, raf = 0, last = 0, onscreen = true, view = { w: 640, h: 300 };
    const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888';
    const pass = () => {
      if (!mode || mode.kind === 'normal') return 1;
      let p = 1;
      on.forEach(id => { const m = mits.find(x => x.id === id); if (m) p *= 1 - ((m.blocks || {})[mode.kind] || 0); });
      return p;
    };
    const say = () => {
      const load = Math.min(160, (mode.rate * (mode.kind === 'normal' ? 1 : pass() * 0.92 + 0.08)) / (c.capacity || 100) * 100);
      return { load, html: `<p><b>${esc(mode.label)}</b></p><p>Target load ${Math.round(load)}% of capacity. ${load > 100 ? '<span class="bad">Service degraded.</span>' : '<span class="good">Service OK.</span>'}${on.size ? ' Mitigations: ' + [...on].map(id => esc((mits.find(m => m.id === id) || {}).label || id)).join(', ') + '.' : ''}</p>` };
    };
    ui.body.querySelectorAll('[data-g=mode] .chip').forEach(b => b.addEventListener('click', () => {
      ui.body.querySelectorAll('[data-g=mode] .chip').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      mode = modes.find(m => m.id === b.dataset.id) || mode;
      ui.setDetail(say().html);
    }));
    ui.body.querySelectorAll('[data-g=mit] .chip').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.id;
      on.has(id) ? on.delete(id) : on.add(id);
      b.classList.toggle('on', on.has(id));
      b.setAttribute('aria-pressed', on.has(id));
      ui.setDetail(say().html);
    }));
    bindSteps(ui.body, ui.detail, elx => { const m = modes[+elx.dataset.step]; if (!m) return ''; mode = m; return say().html; });
    function fit() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(280, Math.round(cv.clientWidth || 320));
      const h = Math.max(230, Math.round(w * 0.5));
      if (cv.dataset.fh !== String(h)) { cv.style.height = h + 'px'; cv.dataset.fh = h; }
      const bw = Math.round(w * dpr), bh = Math.round(h * dpr);
      if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      view = { w, h };
    }
    function step(ts) {
      if (!cv.isConnected) return;
      const dt = Math.min(50, ts - (last || ts)); last = ts; t += dt;
      const W = view.w, H = view.h, chartH = 86, simH = H - chartH - 8, tx = W - 86;
      const col = { panel2: css('--panel2'), ok: css('--ok'), bad: css('--bad'), accent: css('--accent'), muted: css('--muted'), warn: css('--warn'), text: css('--text'), panel: css('--panel') };
      const n = Math.max(1, mode.sources || 1);
      const srcs = Array.from({ length: n }, (_, i) => ({ x: 28 + (i % 3) * 22, y: 20 + (i * (simH - 36) / Math.max(1, n - 1)) }));
      const spawn = mode.rate * dt / 1000 * (reduced() ? 0.25 : 1);
      for (let k = 0; k < spawn; k++) {
        const s = srcs[Math.floor(Math.random() * n)];
        const bad = mode.kind !== 'normal' && Math.random() > 0.08;
        parts.push({ x: s.x, y: s.y, vy: (simH / 2 - s.y), bad, drop: bad && Math.random() > pass() });
      }
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = col.panel2; ctx.fillRect(0, 0, W, simH);
      const edge = W * 0.62;
      if (on.size && mode.kind !== 'normal') {
        ctx.strokeStyle = col.ok; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(edge, 8); ctx.lineTo(edge, simH - 8); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = col.ok; ctx.font = '14px system-ui, sans-serif'; ctx.fillText('mitigation edge', edge - 118, 22);
      }
      ctx.fillStyle = col.muted;
      srcs.forEach(s => { ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, 7); ctx.fill(); });
      const speed = 0.32 * dt;
      parts = parts.filter(p => {
        const k = speed / Math.max(1, tx - p.x);
        p.x += speed; p.y += p.vy * k; p.vy *= 0.99;
        if (p.drop && p.x >= edge) return false;
        if (p.x >= tx) return false;
        ctx.fillStyle = p.bad ? col.bad : col.accent;
        ctx.fillRect(p.x, p.y, 4, 4);
        return true;
      });
      if (parts.length > 1800) parts.splice(0, parts.length - 1800);
      const { load, html } = say();
      ctx.fillStyle = load > 100 ? col.bad : col.ok;
      ctx.fillRect(tx, simH / 2 - 36, 72, 72);
      ctx.fillStyle = col.panel; ctx.fillRect(tx, simH / 2 - 62, 72, 24);
      ctx.fillStyle = col.text; ctx.font = '700 14px system-ui, sans-serif'; ctx.fillText('Target', tx + 8, simH / 2 - 45);
      if (t > 250) { hist.push(load); t = 0; if (hist.length > 48) hist.shift(); }
      const base = H - 8;
      const capY = base - (chartH - 28) * (100 / 160);
      ctx.strokeStyle = col.muted; ctx.beginPath(); ctx.moveTo(8, capY); ctx.lineTo(W - 8, capY); ctx.stroke();
      ctx.fillStyle = col.muted; ctx.font = '14px system-ui, sans-serif'; ctx.fillText('capacity', 8, capY - 6);
      ctx.fillText('load at target', 8, simH + 16);
      ctx.strokeStyle = col.warn; ctx.lineWidth = 2.5; ctx.beginPath();
      hist.forEach((h, i) => { const X = 8 + i * (W - 16) / 47, Y = base - (chartH - 28) * h / 160; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
      ctx.stroke(); ctx.lineWidth = 1;
      meter.style.width = Math.min(100, load / 1.6) + '%';
      meter.className = load > 100 ? 'over' : '';
      ui.setDetail(html);
    }
    function loop(ts) {
      raf = 0;
      if (!cv.isConnected) { io.disconnect(); ro.disconnect(); return; }
      if (!onscreen || document.hidden) return;
      step(ts);
      raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf && onscreen && !document.hidden && cv.isConnected) raf = requestAnimationFrame(loop); }
    const io = new IntersectionObserver(entries => { onscreen = entries.some(e => e.isIntersecting); if (onscreen) kick(); }, { threshold: 0 });
    const ro = new ResizeObserver(() => { if (!cv.isConnected) { ro.disconnect(); return; } fit(); if (onscreen) kick(); });
    fit();
    io.observe(cv);
    ro.observe(cv);
    document.addEventListener('visibilitychange', kick);
    kick();
  }

  function timeline(el, v) {
    const ui = frame(el, v);
    const ev = v.config.events || [];
    ui.body.innerHTML = `<ol class="tl">${ev.map((e, i) => `<li class="sev-${esc(e.severity || 'info')}" data-step="${i}" tabindex="0"><span class="tl-t">${esc(e.t)}</span><span class="tl-l">${esc(e.label)}</span>${e.tag ? `<span class="tag">${esc(e.tag)}</span>` : ''}<div class="tl-d" hidden></div></li>`).join('')}</ol><div class="row"><button type="button" class="btn" data-a="play">Play timeline</button></div>`;
    const lis = () => [...ui.body.querySelectorAll('.tl li')];
    const pick = bindSteps(ui.body, ui.detail, elx => {
      const e = ev[+elx.dataset.step];
      if (!e) return '';
      lis().forEach((li, i) => { const d = li.querySelector('.tl-d'); d.hidden = i !== +elx.dataset.step; if (i === +elx.dataset.step) d.textContent = e.detail || ''; });
      return `<p><b>${esc(e.t)} · ${esc(e.label)}</b></p><p>${esc(e.detail || 'No further note on this event.')}</p>`;
    });
    ui.body.querySelector('[data-a=play]').onclick = () => {
      const rows = lis();
      rows.forEach(l => l.classList.remove('lit'));
      rows.forEach((l, i) => { const go = () => { l.classList.add('lit'); pick(l); }; reduced() ? go() : setTimeout(go, i * 650); });
    };
  }

  function compactNum(n) {
    const v = Number(n) || 0, a = Math.abs(v);
    if (a >= 1e6) return (v / 1e6).toFixed(a >= 1e7 || a % 1e6 === 0 ? 0 : 1).replace(/\.0$/, '') + 'M';
    if (a >= 1e3) return (v / 1e3).toFixed(a >= 1e4 || a % 1e3 === 0 ? 0 : 1).replace(/\.0$/, '') + 'k';
    return String(Math.round(v));
  }
  function chartSVG(c, hidden = new Set(), opts = {}) {
    const labels = c.xLabels || [];
    const n = labels.length || 1;
    const W = opts.width || 640;
    const L = 64, R = 18, T = 28;
    const bandW = (W - L - R) / n;
    const wrapped = labels.map(x => wrapLines(String(x), Math.max(4, Math.floor((bandW - 10) / 8.5))).slice(0, 3));
    const maxLines = Math.max(1, ...wrapped.map(w => w.length));
    const B = 20 + maxLines * 18;
    const H = Math.max(280, (opts.height || 300));
    const plotH = H - T - B;
    const seriesAll = c.series || [];
    const vis = seriesAll.map((s, i) => i).filter(i => !hidden.has(i));
    const all = vis.flatMap(i => seriesAll[i].values).concat(c.threshold ? [c.threshold.value] : [1]);
    const log = !!c.log, max = Math.max(1, ...all.map(Number));
    const yv = v => { const x = Number(v) || 0; return log ? (x <= 0 ? 0 : Math.log10(x) / Math.log10(max)) : x / max; };
    let s = `<svg class="chart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(c.yLabel || 'chart')}">`;
    for (let g = 0; g <= 4; g++) {
      const y = T + plotH - plotH * g / 4;
      const val = log ? Math.pow(10, Math.log10(max) * g / 4) : max * g / 4;
      s += `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" class="grid"/><text x="${L - 8}" y="${y + 5}" class="axis" text-anchor="end">${compactNum(val)}</text>`;
    }
    wrapped.forEach((lines, i) => lines.forEach((ln, li) => {
      s += `<text x="${L + bandW * i + bandW / 2}" y="${T + plotH + 20 + li * 18}" class="axis" text-anchor="middle">${esc(ln)}</text>`;
    }));
    vis.forEach((si, k) => {
      const sr = seriesAll[si], col = PALETTE[si % PALETTE.length];
      if (c.type === 'line') {
        const pts = sr.values.map((val, i) => `${L + bandW * i + bandW / 2},${T + plotH - plotH * yv(val)}`);
        s += `<polyline points="${pts.join(' ')}" fill="none" stroke="${col}" stroke-width="3"/>`;
        sr.values.forEach((val, i) => s += `<circle cx="${L + bandW * i + bandW / 2}" cy="${T + plotH - plotH * yv(val)}" r="5" fill="${col}"/>`);
      } else {
        const bw = Math.max(4, bandW * 0.72 / Math.max(1, vis.length));
        sr.values.forEach((val, i) => {
          const h = Math.max(0, plotH * yv(val));
          s += `<rect x="${L + bandW * i + bandW * 0.14 + k * bw}" y="${T + plotH - h}" width="${Math.max(2, bw - 3)}" height="${h}" fill="${col}" rx="3"/>`;
        });
      }
    });
    if (c.threshold) {
      const y = T + plotH - plotH * yv(c.threshold.value);
      const lab = c.threshold.label || 'threshold';
      s += `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" class="thresh"/><text class="thresh-t" x="${L + 6}" y="${Math.max(T + 16, y - 8)}">${esc(lab)}</text>`;
    }
    (c.annotations || []).forEach(a => {
      const x = L + bandW * a.x + bandW / 2;
      s += `<line x1="${x}" x2="${x}" y1="${T}" y2="${T + plotH}" class="annot"/>`;
    });
    labels.forEach((_, i) => {
      s += `<rect class="hit" data-step="${i}" tabindex="0" role="button" aria-label="${esc(labels[i])}" x="${L + bandW * i}" y="${T}" width="${bandW}" height="${plotH}" fill="transparent"/>`;
    });
    return s + '</svg>';
  }
  function chart(el, v) {
    const ui = frame(el, v);
    const c = v.config || {};
    const hidden = new Set();
    ui.body.innerHTML = `${c.yLabel ? `<p class="small">${esc(c.yLabel)}${c.log ? ' (log scale)' : ''}</p>` : ''}<p class="scroll-hint" hidden>Swipe sideways to see every label.</p><div class="chart-wrap"></div><div class="legend">${(c.series || []).map((s, i) => `<button type="button" class="chip on" data-i="${i}" aria-pressed="true"><i style="background:${PALETTE[i % PALETTE.length]}"></i>${esc(s.name)}</button>`).join('')}</div>`;
    const wrap = ui.body.querySelector('.chart-wrap');
    const hint = ui.body.querySelector('.scroll-hint');
    let sig = '';
    const paint = () => {
      const avail = Math.max(260, Math.round((wrap.clientWidth || ui.body.clientWidth || 320)));
      const n = Math.max(1, (c.xLabels || []).length);
      const need = Math.max(avail, n * 96 + 86);
      const scroll = need > avail + 8;
      const key = avail + ':' + (scroll ? need : avail) + ':' + [...hidden].join(',');
      if (key === sig && wrap.querySelector('svg')) return;
      sig = key;
      wrap.classList.toggle('viz-scroll', scroll);
      hint.hidden = !scroll;
      wrap.setAttribute('tabindex', scroll ? '0' : '-1');
      wrap.innerHTML = chartSVG(c, hidden, { width: scroll ? need : avail, height: 320 });
    };
    watchSize(wrap, paint);
    ui.body.querySelectorAll('.legend .chip').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i;
      hidden.has(i) ? hidden.delete(i) : hidden.add(i);
      if (hidden.size === (c.series || []).length) hidden.delete(i);
      b.classList.toggle('on', !hidden.has(i));
      b.setAttribute('aria-pressed', String(!hidden.has(i)));
      sig = '';
      paint();
    }));
    bindSteps(wrap, ui.detail, elx => {
      const i = +elx.dataset.step;
      const xlab = (c.xLabels || [])[i] ?? '';
      const bits = (c.series || []).filter((_, si) => !hidden.has(si)).map(s => `${s.name}: ${Number(s.values[i] || 0).toLocaleString()}`);
      const ann = (c.annotations || []).filter(a => a.x === i).map(a => a.label);
      return `<p><b>${esc(xlab)}</b></p><p>${esc(bits.join(' · ') || 'No series shown.')}</p>${ann.length ? `<p>${esc(ann.join('. '))}</p>` : ''}${c.threshold ? `<p>Threshold: ${esc(c.threshold.label || '')} at ${Number(c.threshold.value).toLocaleString()}.</p>` : ''}`;
    });
  }

  function heatmap(el, v) {
    const ui = frame(el, v);
    const c = v.config || {}, items = c.items || [];
    const cells = [];
    for (let y = 5; y >= 1; y--) for (let x = 1; x <= 5; x++) {
      const score = x * y;
      const tone = score >= 15 ? 'var(--bad)' : score >= 8 ? 'var(--warn)' : 'var(--ok)';
      const here = items.map((it, i) => ({ it, i })).filter(o => o.it.x === x && o.it.y === y);
      cells.push(`<div class="heat-cell" style="--cell:${tone}">${here.map(o => `<button type="button" class="heat-pick" data-step="${o.i}" aria-label="${esc(o.it.label)}">${o.i + 1}</button>`).join('')}</div>`);
    }
    ui.body.innerHTML = `<div class="heat-wrap"><div class="heat"><div class="heat-ylab">${esc(c.yLabel || 'Impact')}</div><div><div class="heat-grid">${cells.join('')}</div></div><div class="heat-xlab">${esc(c.xLabel || 'Likelihood')} →</div></div><ol class="hlist">${items.map((it, i) => `<li><button type="button" data-step="${i}">${i + 1}. ${esc(it.label)} <span class="muted">L${it.x} × I${it.y} = ${it.x * it.y}</span></button></li>`).join('')}</ol></div>`;
    bindSteps(ui.body, ui.detail, elx => {
      const it = items[+elx.dataset.step];
      if (!it) return '';
      const score = it.x * it.y;
      const band = score >= 15 ? 'High' : score >= 8 ? 'Medium' : 'Lower';
      return `<p><b>${esc(it.label)}</b></p><p>Likelihood ${it.x} × impact ${it.y} = ${score}. ${band} priority on this matrix.</p>`;
    });
  }

  function attackpath(el, v) {
    const ui = frame(el, v);
    const c = v.config || {};
    const on = new Set();
    ui.body.innerHTML = `<div class="chain"></div><div class="chips">${(c.controls || []).map(k => `<button type="button" class="chip toggle" data-id="${esc(k.id)}" aria-pressed="false">${esc(k.label)}</button>`).join('')}</div>`;
    const chain = ui.body.querySelector('.chain');
    const draw = () => {
      const hit = new Map();
      on.forEach(id => { const k = (c.controls || []).find(x => x.id === id); (k && k.breaks || []).forEach(s => hit.set(s, k)); });
      let broken = false;
      chain.innerHTML = (c.steps || []).map((s, i) => {
        const k = hit.get(s.id);
        const blocked = k && !k.detectOnly;
        const cls = blocked ? 'blocked' : k ? 'detected' : broken ? 'dim' : '';
        if (blocked) broken = true;
        return `${i ? arrow() : ''}<button type="button" class="step ${cls}" data-step="${i}" data-id="${esc(s.id)}"><span class="step-no">${i + 1}</span><b>${esc(s.label)}</b><small>${esc(s.tactic || '')}${s.technique ? ' · ' + esc(s.technique) : ''}</small>${k ? `<em>${k.detectOnly ? 'Detected' : 'Blocked'}: ${esc(k.label)}</em>` : ''}</button>`;
      }).join('');
      fitChain(chain);
    };
    bindSteps(chain, ui.detail, elx => {
      const s = (c.steps || [])[+elx.dataset.step];
      if (!s) return '';
      const k = [...on].map(id => (c.controls || []).find(x => x.id === id)).find(x => x && (x.breaks || []).includes(s.id));
      const note = k ? (k.detectOnly ? 'Detected only. ' : 'Blocked here. ') + (k.note || k.label) : (s.tactic ? s.tactic + (s.technique ? ' · ' + s.technique : '') + '. ' : '') + 'No control is applied to this step yet.';
      return `<p><b>${+elx.dataset.step + 1}. ${esc(s.label)}</b></p><p>${esc(note)}</p>`;
    });
    ui.body.querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.id;
      on.has(id) ? on.delete(id) : on.add(id);
      b.classList.toggle('on', on.has(id));
      b.setAttribute('aria-pressed', String(on.has(id)));
      draw();
      const k = (c.controls || []).find(x => x.id === id);
      if (k && on.has(id)) ui.setDetail(`<p><b>${esc(k.label)}</b></p><p>${esc(k.note || (k.detectOnly ? 'This control detects the step. It does not remove it.' : 'This control breaks the listed step.'))}</p>`);
    }));
    watchChain(chain);
    draw();
  }

  function pipeline(el, v) {
    const ui = frame(el, v);
    const stages = (v.config || {}).stages || [];
    let timers = [];
    ui.body.innerHTML = `<div class="chain pipe">${stages.map((s, i) => `${i ? arrow() : ''}<button type="button" class="step" data-step="${i}"><span class="step-no">${i + 1}</span><b>${esc(s.label)}</b>${s.tools ? `<span class="step-plain">${esc(s.tools)}</span>` : ''}${s.gate ? '<em>Gate</em>' : ''}</button>`).join('')}</div><div class="row"><button type="button" class="btn" data-a="good">Run clean commit</button><button type="button" class="btn" data-a="bad">Run vulnerable commit</button></div>`;
    watchChain(ui.body.querySelector('.chain'));
    bindSteps(ui.body, ui.detail, elx => {
      const s = stages[+elx.dataset.step];
      if (!s) return '';
      return `<p><b>${+elx.dataset.step + 1}. ${esc(s.label)}</b></p><p>${esc(s.tools ? 'Uses ' + s.tools + '. ' : '')}${esc(s.gate ? (s.failNote || 'This gate can stop a bad change.') : 'This stage passes work to the next one.')}</p>`;
    });
    const run = bad => {
      timers.forEach(clearTimeout); timers = [];
      const st = [...ui.body.querySelectorAll('.chain .step')];
      st.forEach(x => x.classList.remove('passed', 'blocked', 'dim'));
      let stop = -1;
      stages.forEach((s, i) => {
        if (stop >= 0) return;
        const delay = reduced() ? 0 : i * 420;
        timers.push(setTimeout(() => {
          if (bad && s.gate && s.catches) {
            st[i].classList.add('blocked');
            ui.setDetail(`<p><b>Blocked at ${esc(s.label)}</b></p><p>${esc(s.failNote || 'The gate stopped this change.')}</p>`);
          } else st[i].classList.add('passed');
        }, delay));
        if (bad && s.gate && s.catches) stop = i;
      });
      if (!bad) timers.push(setTimeout(() => ui.setDetail('<p><b>All stages passed.</b></p><p>The clean commit went through every gate.</p>'), reduced() ? 0 : stages.length * 420));
    };
    ui.body.querySelector('[data-a=good]').onclick = () => run(false);
    ui.body.querySelector('[data-a=bad]').onclick = () => run(true);
  }

  function layers(el, v) {
    const ui = frame(el, v);
    const c = v.config || {}, n = (c.layers || []).length || 1;
    ui.body.innerHTML = `<div class="pyr">${c.topLabel ? `<p class="small">${esc(c.topLabel)}</p>` : ''}${(c.layers || []).map((l, i) => `<button type="button" class="pyr-l" data-step="${i}" style="width:${Math.round(52 + 48 * (i + 1) / n)}%">${esc(l.label)}</button>`).join('')}${c.bottomLabel ? `<p class="small">${esc(c.bottomLabel)}</p>` : ''}</div>`;
    bindSteps(ui.body, ui.detail, elx => {
      const l = (c.layers || [])[+elx.dataset.step];
      return l ? `<p><b>${esc(l.label)}</b></p><p>${esc(l.note || 'This layer is part of the model.')}</p>` : '';
    });
  }
  function compare(el, v) {
    const ui = frame(el, v);
    const cols = (v.config || {}).columns || [];
    ui.body.innerHTML = `<div class="cmp">${cols.map((col, i) => `<div class="cmp-c" tabindex="0" role="button" data-step="${i}"><h4>${esc(col.title)}</h4><ul>${(col.points || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul>${col.example ? `<p><small>Example</small><br><code>${esc(col.example)}</code></p>` : ''}${col.mitigation ? `<p><small>Mitigation</small><br>${esc(col.mitigation)}</p>` : ''}</div>`).join('')}</div>`;
    bindSteps(ui.body, ui.detail, elx => {
      const col = cols[+elx.dataset.step];
      if (!col) return '';
      return `<p><b>${esc(col.title)}</b></p><p>${esc((col.points || []).join(' '))}</p>${col.example ? `<p><code>${esc(col.example)}</code></p>` : ''}${col.mitigation ? `<p>${esc(col.mitigation)}</p>` : ''}`;
    });
  }
  function text(el, v) {
    const ui = frame(el, v);
    const raw = (v.config || {}).text || '';
    ui.body.innerHTML = `<p class="scroll-hint">Swipe sideways if a line is wider than the screen.</p><div class="viz-scroll ascii-scroll" tabindex="0"><pre class="ascii" data-step="0" tabindex="0">${esc(raw)}</pre></div>`;
    const sc = ui.body.querySelector('.viz-scroll');
    const hint = ui.body.querySelector('.scroll-hint');
    requestAnimationFrame(() => { if (sc && hint) hint.hidden = sc.scrollWidth <= sc.clientWidth + 4; });
    bindSteps(ui.body, ui.detail, () => `<p>${esc(v.teaches || 'A text sketch of the same idea.')}</p>`);
  }

  const COMPONENTS = { flow, sequence, traffic, timeline, chart, heatmap, attackpath, pipeline, layers, compare, text };
  function render(el, v) {
    const fn = COMPONENTS[v && v.component];
    if (!fn) { el.innerHTML = `<div class="panel warn">Unknown visual component "${esc(v && v.component)}".</div>`; return; }
    try { fn(el, v); }
    catch (e) { console.error(e); el.innerHTML = `<div class="panel warn">Visual "${esc(v.title)}" failed to render.</div>`; }
  }
  window.CAVisuals = { render, flowSVG, chartSVG, components: Object.keys(COMPONENTS), esc };
})();
