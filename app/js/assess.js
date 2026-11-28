/* Assessment renderers: mcq (optionally with a visual), order (sequence ordering), label (architecture labeling),
 * spotpath (tap the step(s)). CAAssess.render(el, item, {visuals, onResult(correct)}) */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a, seed) => { const r = a.map((x, i) => [x, Math.sin(seed * 9301 + i * 49297) % 1]); r.sort((p, q) => p[1] - q[1]); const out = r.map(x => x[0]); if (out.every((x, i) => x === a[i]) && a.length > 1) out.push(out.shift()); return out; };
  const LABEL = { mcq: 'Multiple choice', order: 'Sequence ordering', label: 'Architecture labeling', spotpath: 'Spot the attack path' };
  function feedback(el, ok, explain) { const f = el.querySelector('.fb'); f.className = 'fb ' + (ok ? 'good' : 'bad'); f.innerHTML = `<b>${ok ? 'Correct.' : 'Not quite.'}</b> ${esc(explain || '')}`; }
  function render(el, it, ctx = {}) {
    const type = it.type || 'mcq', seed = (it.q || '').length + 7;
    el.innerHTML = `<div class="q"><div class="qtype">${LABEL[type] || type}${it.topic ? ' · ' + esc(it.topic) : ''}</div><p class="qq">${esc(it.q)}</p><div class="qvis"></div><div class="qbody"></div><div class="row"><button class="btn primary check">Check answer</button></div><div class="fb" aria-live="polite"></div></div>`;
    const body = el.querySelector('.qbody'), vis = el.querySelector('.qvis');
    if (it.visualRef != null && ctx.visuals && ctx.visuals[it.visualRef] && window.CAVisuals) window.CAVisuals.render(vis, ctx.visuals[it.visualRef]);
    let check;
    if (type === 'mcq') {
      body.innerHTML = it.options.map((o, i) => `<label class="opt"><input type="radio" name="q${seed}${ctx.n || ''}" value="${i}"> <span>${esc(o)}</span></label>`).join('');
      check = () => { const c = body.querySelector('input:checked'); if (!c) return null; return +c.value === it.answer; };
    } else if (type === 'order') {
      let cur = shuffle(it.items.slice(), seed);
      const draw = () => body.innerHTML = `<ol class="order">${cur.map((x, i) => `<li><span>${esc(x)}</span><span class="ord-btns"><button class="mini" data-up="${i}" aria-label="Move up">&uarr;</button><button class="mini" data-dn="${i}" aria-label="Move down">&darr;</button></span></li>`).join('')}</ol>`;
      body.addEventListener('click', e => { const u = e.target.dataset.up, d = e.target.dataset.dn; if (u != null && +u > 0) { [cur[+u - 1], cur[+u]] = [cur[+u], cur[+u - 1]]; draw(); } if (d != null && +d < cur.length - 1) { [cur[+d + 1], cur[+d]] = [cur[+d], cur[+d + 1]]; draw(); } });
      draw(); check = () => cur.every((x, i) => x === it.items[i]);
    } else if (type === 'label') {
      const blanks = it.config.nodes.filter(n => n.blank); let k = 0; const num = {}; blanks.forEach(n => num[n.id] = ++k);
      vis.innerHTML = `<figure class="viz"><div class="viz-body">${window.CAVisuals.flowSVG(it.config, { static: true, blankLabel: n => '#' + num[n.id] })}</div></figure>`;
      body.innerHTML = blanks.map(n => `<label class="lbl">#${num[n.id]} <select data-id="${esc(n.id)}"><option value="">Choose...</option>${it.choices.map(c => `<option>${esc(c)}</option>`).join('')}</select></label>`).join('');
      check = () => { const sel = [...body.querySelectorAll('select')]; if (sel.some(s => !s.value)) return null; return sel.every(s => it.answers[s.dataset.id] === s.value); };
    } else if (type === 'spotpath') {
      const picked = new Set();
      body.innerHTML = `<div class="chain">${it.steps.map((s, i) => `${i ? '<span class="arrow">&rarr;</span>' : ''}<button class="step pick" data-i="${i}" aria-pressed="false">${esc(s)}</button>`).join('')}</div>`;
      body.querySelectorAll('.pick').forEach(b => b.onclick = () => { const i = +b.dataset.i; picked.has(i) ? picked.delete(i) : picked.add(i); b.classList.toggle('on'); b.setAttribute('aria-pressed', picked.has(i)); });
      check = () => { if (!picked.size) return null; const a = new Set(it.answer); return picked.size === a.size && [...picked].every(x => a.has(x)); };
    } else { body.innerHTML = `<p class="warn">Unsupported assessment type ${esc(type)}</p>`; check = () => null; }
    el.querySelector('.check').onclick = () => { const ok = check(); if (ok === null) { el.querySelector('.fb').innerHTML = '<span class="muted">Answer first.</span>'; return; } feedback(el, ok, it.explain); ctx.onResult && ctx.onResult(ok); };
  }
  window.CAAssess = { render, types: Object.keys(LABEL) };
})();
