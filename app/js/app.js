/* Cyber Academy app shell: hash router + views. Content comes from /content, /labs, /projects JSON. */
(function () {
  const $ = s => document.querySelector(s), esc = window.CAVisuals.esc, S = window.CAStore;
  const st = () => S.get(), save = () => S.save();
  const D = { lessons: {} };
  const app = $('#app');
  const MODES = { quick: 'Quick · 15 min', standard: 'Standard · 45 min', deep: 'Deep · 90-120 min' };
  const TABS = ['learn', 'visualize', 'watch', 'practice', 'interview'];
  const NAV = [['today', 'Today', '◎'], ['curriculum', 'Learn', '▤'], ['practice', 'Practice', '✎'], ['progress', 'Progress', '▲'], ['more', 'More', '⋯']];
  const MODULES = [['today', 'Today'], ['curriculum', 'Curriculum'], ['videos', 'Video library'], ['library', 'Knowledge library'], ['labs', 'Labs'], ['projects', 'Projects'], ['interview', 'Interview prep'], ['flashcards', 'Flashcards'], ['assess', 'Assessments'], ['progress', 'Progress'], ['notes', 'Notes & bookmarks'], ['settings', 'Settings & backup']];

  // ---------- safe HTML for lesson sections (repo content; still sanitize) ----------
  function safeHTML(html) {
    const t = document.createElement('template'); t.innerHTML = html;
    t.content.querySelectorAll('script,iframe,object,embed,style,link,meta,form').forEach(n => n.remove());
    t.content.querySelectorAll('*').forEach(n => [...n.attributes].forEach(a => { if (/^on/i.test(a.name) || (/^(href|src)$/i.test(a.name) && /^\s*javascript:/i.test(a.value))) n.removeAttribute(a.name); }));
    t.content.querySelectorAll('a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener noreferrer'; });
    return t.innerHTML;
  }
  function md(s) { // tiny markdown subset for contributor content
    const lines = String(s).split('\n'); let out = '', list = null, code = false;
    const inl = x => esc(x).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    for (const l of lines) {
      if (l.startsWith('```')) { out += code ? '</pre>' : '<pre>'; code = !code; continue; }
      if (code) { out += esc(l) + '\n'; continue; }
      const m = l.match(/^\s*([-*]|\d+\.)\s+(.*)/);
      if (m) { const tag = /\d/.test(m[1]) ? 'ol' : 'ul'; if (list !== tag) { if (list) out += `</${list}>`; out += `<${tag}>`; list = tag; } out += `<li>${inl(m[2])}</li>`; continue; }
      if (list) { out += `</${list}>`; list = null; }
      const h = l.match(/^(#{2,4})\s+(.*)/); if (h) { out += `<h${h[1].length + 1}>${inl(h[2])}</h${h[1].length + 1}>`; continue; }
      if (l.trim()) out += `<p>${inl(l)}</p>`;
    }
    if (list) out += `</${list}>`; if (code) out += '</pre>'; return out;
  }
  const sectionHTML = s => `<h3>${esc(s.heading || '')}</h3>${s.html ? safeHTML(s.html) : md(s.markdown || '')}`;

  // ---------- data ----------
  const J = p => fetch(p).then(r => { if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); });
  async function load() {
    const [cur, vids, res, lib, ib, labs, projects] = await Promise.all(['content/curriculum.json', 'content/videos.json', 'content/resources.json', 'content/library.json', 'content/interview.json', 'labs/labs.json', 'projects/projects.json'].map(J));
    Object.assign(D, { cur, vids, res, lib, ib, labs, projects });
    D.video = Object.fromEntries(vids.videos.concat(vids.courses).map(v => [v.id, v]));
    D.resource = Object.fromEntries(res.resources.map(r => [r.id, r]));
    D.all = cur.weeks.flatMap(w => w.lessons.map(l => Object.assign({ week: w.week }, l)));
    await Promise.all(D.all.filter(l => l.file).map(l => J(l.file).then(x => D.lessons[l.id] = x).catch(e => console.warn('lesson failed', l.id, e))));
    const n = S.applyLegacy(cur); if (n) toast(`Imported ${n} completed lessons from the original app.`);
  }
  const lessonMeta = id => D.all.find(l => l.id === id);
  const core = () => D.all.filter(l => !l.bonus);

  // ---------- helpers ----------
  function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 2600); }
  const extLink = (u, t) => `<a class="ext" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)} ↗</a>`;
  const badge = s => `<span class="badge ${esc(s)}">${s === 'complete' ? 'Complete' : s === 'outline' ? 'Outline - full lesson pending' : esc(s)}</span>`;
  const access = a => `<span class="acc ${esc(a)}">${{ free: 'Free', subscription: 'Subscription', trial: 'Trial', paid: 'Paid' }[a] || esc(a)}</span>`;
  const mode = () => st().settings.mode;
  function bm(key, title, route) { const b = st().bookmarks; if (b[key]) delete b[key]; else b[key] = { title, route, ts: Date.now() }; save(); }
  const bmBtn = (key, title, route) => `<button class="btn ghost" data-bm="${esc(key)}" data-title="${esc(title)}" data-route="${esc(route)}">${st().bookmarks[key] ? '★ Bookmarked' : '☆ Bookmark'}</button>`;
  function nextLesson() { return core().find(l => !st().completed[l.id]) || core()[core().length - 1]; }
  function recordQuiz(qid, topic, ok) { const q = st().quiz; q[qid] = { ok, ts: Date.now(), topic: topic || 'General' }; save(); }
  function topicStats() { const t = {}; Object.values(st().quiz).forEach(r => { const x = t[r.topic] = t[r.topic] || { ok: 0, n: 0 }; x.n++; if (r.ok) x.ok++; }); Object.entries(st().cards).forEach(([id, c]) => { if (c.lapses && c.topic) { const x = t[c.topic] = t[c.topic] || { ok: 0, n: 0 }; x.n += c.lapses; } }); return t; }
  function videoCard(ref, role) {
    const v = D.video[ref]; if (!v) return `<div class="panel warn">Missing video ref ${esc(ref)}</div>`;
    const w = st().watched[ref];
    return `<div class="vcard"><div class="vrole">${esc(role || v.kind || '')} · ${esc(v.platform)} · ${esc(v.duration)} ${access(v.access)}</div><b>${esc(v.title)}</b><div class="muted">${esc(v.creator)}</div>${v.reason ? `<p class="small">${esc(v.reason)}</p>` : ''}${(v.chapters || []).length ? `<details><summary>Chapters (${v.chapters.length})</summary><ul class="small">${v.chapters.map(c => `<li><a href="${esc(v.url)}&t=${c.t}s" target="_blank" rel="noopener noreferrer">${Math.floor(c.t / 60)}:${String(c.t % 60).padStart(2, '0')}</a> ${esc(c.title)}</li>`).join('')}</ul></details>` : ''}<div class="row">${extLink(v.url, 'Open on ' + v.platform)}<button class="btn ghost" data-watch="${esc(ref)}">${w ? '✓ Marked watched' : 'Mark watched'}</button></div></div>`;
  }
  const resLink = id => { const r = typeof id === 'string' ? D.resource[id] : id; if (!r) return ''; return `<li>${extLink(r.url, r.title)} <small class="muted">${esc(r.provider)}</small> ${access(r.access)}${r.kind === 'search' ? ' <small class="warn-t">search fallback</small>' : ''}${r.note ? ` <small class="muted">${esc(r.note)}</small>` : ''}</li>`; };

  // ---------- views ----------
  const V = {};
  V.today = () => {
    const n = nextLesson(), done = Object.keys(st().completed).filter(id => lessonMeta(id) && !lessonMeta(id).bonus).length, L = D.lessons[n.id];
    const due = Object.values(st().cards).filter(c => c.due <= Date.now()).length;
    const weak = Object.entries(topicStats()).filter(([, x]) => x.n >= 2 && x.ok / x.n < 0.7).map(([k]) => k);
    return `<h1>Today</h1><div class="chips">${Object.entries(MODES).map(([k, t]) => `<button class="chip${mode() === k ? ' on' : ''}" data-mode="${k}">${t}</button>`).join('')}</div>
    <section class="hero"><div class="tag">Next · Week ${n.week} · Day ${n.day}</div><h2>${esc(n.title)}</h2>${badge(n.status)}<p>${esc(L ? L.summary : n.outline.concept)}</p>${L ? `<ul class="small">${L.objectives.slice(0, mode() === 'quick' ? 2 : 5).map(o => `<li>${esc(o)}</li>`).join('')}</ul><p class="muted small">${L.estimatedMinutes[mode()]} min in ${MODES[mode()].split(' ·')[0]} mode</p>` : ''}<a class="btn primary" href="#/lesson/${n.id}">Continue →</a></section>
    <div class="grid"><section><h3>Progress</h3><div class="bar"><span style="width:${done / 78 * 100}%"></span></div>${done} / 78 lessons</section><section><h3>Flashcards due</h3><p class="big">${due}</p><a class="btn" href="#/flashcards">Review</a></section><section><h3>Weak topics</h3>${weak.length ? `<ul>${weak.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : '<p class="muted">None yet - take some assessments.</p>'}</section><section><h3>Project</h3><p>Project 1 - SOC lab starts in Week 1.</p><a class="btn" href="#/project/p1">Open</a></section></div>
    <section><h3>Log study time</h3><div class="row"><input type="number" min="1" max="600" id="mins" placeholder="Minutes" style="max-width:120px"><input id="mnote" placeholder="What did you study?"><button class="btn" id="logbtn">Log</button></div><p class="muted small">Total logged: ${st().studyLog.reduce((a, b) => a + b.minutes, 0)} min</p></section>`;
  };
  V.curriculum = () => `<h1>Curriculum</h1><p class="muted">13 weeks · 6 lessons + a review day each week · 78 stable lesson IDs. <span class="badge complete">Complete</span> lessons are fully detailed; <span class="badge outline">Outline</span> lessons have a concept, task and interview question while the full lesson is in progress.</p>` + D.cur.weeks.map(w => {
    const d = w.lessons.filter(l => st().completed[l.id]).length;
    return `<section><details ${w.week === nextLesson().week ? 'open' : ''}><summary><b>Week ${w.week} · ${esc(w.title)}</b> <small class="muted">${d}/${w.lessons.length}</small></summary><p class="small muted">${esc(w.focus)}${w.project ? ` · Project ${esc(w.project.toUpperCase())}` : ''}</p><div class="stack">${w.lessons.map(l => `<a class="lesson-row" href="#/lesson/${l.id}"><span>${st().completed[l.id] ? '✓' : '○'} ${l.bonus ? 'Bonus' : 'Day ' + l.day} · ${esc(l.title)}</span>${badge(l.status)}</a>`).join('')}<a class="lesson-row" href="#/review/${w.review.id}"><span>◇ Day 7 · ${esc(w.review.title)}</span>${badge(w.review.status)}</a></div></details></section>`;
  }).join('');
  V.lesson = (id, tab) => {
    const m = lessonMeta(id); if (!m) return '<h1>Not found</h1>';
    const L = D.lessons[id]; tab = TABS.includes(tab) ? tab : 'learn';
    const head = `<a class="back" href="#/curriculum">← Curriculum</a><div class="tag">Week ${m.week} · ${m.bonus ? 'Bonus lesson' : 'Day ' + m.day} · ${esc(id)}</div><h1>${esc(m.title)}</h1>${badge(m.status)}`;
    if (!L) { const o = m.outline; return head + `<section><p>${esc(o.concept)}</p><h3>Practice task</h3><p>${esc(o.lab)}</p><h3>Interview recall</h3><p>${esc(o.question)}</p><details><summary>Reveal model answer</summary><p>${esc(o.answer)}</p></details><h3>Resources</h3><ul>${o.resources.map(u => `<li>${extLink(u, u.replace(/^https?:\/\//, ''))}</li>`).join('')}${o.searchFallbacks.map(f => `<li>${extLink(f.url, f.label)}</li>`).join('')}</ul><p class="muted small">This lesson is an outline. The full lesson (5 tabs, visuals, verified videos, assessments) is not written yet. See TASK_QUEUE.md in the repo for what is next.</p></section>` + footer(id, m.title); }
    const tabs = `<nav class="tabs" role="tablist">${TABS.map(t => `<a role="tab" aria-selected="${t === tab}" class="${t === tab ? 'on' : ''}" href="#/lesson/${id}/${t}">${t[0].toUpperCase() + t.slice(1)}</a>`).join('')}</nav><div class="chips small">${Object.entries(MODES).map(([k, t]) => `<button class="chip${mode() === k ? ' on' : ''}" data-mode="${k}">${t}</button>`).join('')}</div>`;
    return head + `<p class="muted">${esc(L.difficulty)} · ${L.estimatedMinutes[mode()]} min (${mode()})</p>` + tabs + `<div id="tab">${TAB[tab](L)}</div>` + footer(id, L.title);
  };
  function footer(id, title) {
    const k = 'lesson:' + id;
    return `<section><h3>Notes</h3><textarea data-note="${esc(k)}" placeholder="What did you test? What result did you get?">${esc(st().notes[k] || '')}</textarea><label class="check"><input type="checkbox" data-done="${esc(id)}" ${st().completed[id] ? 'checked' : ''}> I can explain this lesson and completed or documented the exercise.</label><div class="row">${bmBtn(k, title, '#/lesson/' + id)}${(() => { const i = D.all.findIndex(l => l.id === id), nx = D.all[i + 1]; return nx ? `<a class="btn primary" href="#/lesson/${nx.id}">Next: ${esc(nx.title)} →</a>` : ''; })()}</div></section>`;
  }
  const TAB = {
    learn: L => { const q = mode() === 'quick', deep = mode() === 'deep';
      return `<section><h3>Quick refresher</h3><p>${esc(L.summary)}</p>${q ? '' : `<h3>Objectives</h3><ul>${L.objectives.map(o => `<li>${esc(o)}</li>`).join('')}</ul><h3>Prerequisites</h3><ul>${L.prerequisites.map(o => `<li>${esc(o)}</li>`).join('')}</ul>`}</section>${q ? '' : `<section>${L.sections.map(sectionHTML).join('')}</section><section><h3>Key terms</h3><dl class="terms">${L.terms.map(t => `<dt>${esc(t.term)}</dt><dd>${esc(t.definition)}</dd>`).join('')}</dl></section><section><h3>Real-world use cases</h3><ul>${L.useCases.map(u => `<li>${esc(u)}</li>`).join('')}</ul></section>`}${deep ? `<section><h3>Troubleshooting scenarios</h3>${L.troubleshooting.map(t => `<details><summary>${esc(t.problem)}</summary><p><b>Cause:</b> ${esc(t.cause)}</p><p><b>Fix:</b> ${t.fix.includes('<code>') ? safeHTML(t.fix) : esc(t.fix)}</p></details>`).join('')}</section>` : ''}<section><h3>Completion criteria</h3><ul>${L.completion.map(c => `<li>${esc(c)}</li>`).join('')}</ul><p class="small muted">Certification objectives touched: ${esc((L.certObjectives || []).join('; '))}</p></section>`; },
    visualize: L => `<p class="muted small">${L.visuals.length} visuals - app-owned, interactive where marked. Simulations are illustrative only.</p>` + L.visuals.map((v, i) => `<div class="vslot" data-v="${i}"></div>`).join('') + (L.exercises[0] ? `<p><a class="btn" href="#/lab/${L.exercises[0].id}">Open the lab →</a></p>` : ''),
    watch: L => { const roles = mode() === 'quick' ? L.videos.slice(0, 1) : L.videos; return `<p class="muted small">Links open on the platform - nothing is embedded or downloaded. "Mark watched" is manual; the app does not track external viewing.</p>` + ['intro', 'deep', 'demo', 'course'].map(r => { const vs = roles.filter(v => v.role === r); return vs.length ? `<h3>${{ intro: 'Short introduction', deep: 'Deeper technical', demo: 'Hands-on demo / lab', course: 'LinkedIn Learning courses' }[r]}</h3>` + vs.map(v => videoCard(v.ref, v.role)).join('') : ''; }).join('') + `<h3>Official documentation & resources</h3><ul>${L.docs.map(resLink).join('')}</ul>`; },
    practice: L => { const q = mode() === 'quick';
      return (q ? '' : L.exercises.map(e => `<section><h3>Exercise: ${esc(e.title)}</h3><p class="small muted">${esc(e.environment)} · ${esc(e.cost)}</p><ol>${e.steps.map(s => `<li>${safeHTML(s)}</li>`).join('')}</ol><p><b>Expected:</b> ${esc(e.expected)}</p>${(e.datasets || []).map(d => `<a class="btn" href="${esc(d)}" download>Download ${esc(d.split('/').pop())}</a>`).join(' ')} <a class="btn" href="#/lab/${esc(e.id)}">Lab page</a></section>`).join('')) +
      `<section><h3>Flashcards (${q ? 5 : L.flashcards.length})</h3>${L.flashcards.slice(0, q ? 5 : 99).map((f, i) => `<details class="fc"><summary>${esc(f.front)}</summary><p>${esc(f.back)}</p></details>`).join('')}<button class="btn" data-addcards="${esc(L.id)}">Add to spaced-repetition deck</button></section>` +
      (q ? '' : `<section><h3>Knowledge assessment (${L.assessments.length})</h3><div id="quiz"></div></section>`) +
      (L.projectRefs || []).map(p => `<section><h3>Project milestone</h3><p>${esc(p.milestone)}</p><a class="btn" href="#/project/${esc(p.project)}">Project ${esc(p.project.toUpperCase())}</a></section>`).join(''); },
    interview: L => (mode() === 'quick' ? L.interview.slice(0, 1) : L.interview).map((q, i) => iq(q, `${L.id}:${i}`)).join('')
  };
  function iq(q, key) { const r = st().interview[key]; return `<section class="iq"><div class="small muted">${esc(q.difficulty || '')}${q.category ? ' · ' + esc(q.category) : ''}${q.technology ? ' · ' + esc(q.technology) : ''}</div><p><b>${esc(q.q)}</b></p><p class="small muted">Answer aloud first, then reveal.</p><details><summary>Reveal model answer</summary><p>${esc(q.a)}</p>${(q.followups || []).length ? `<p class="small"><b>Follow-ups:</b> ${q.followups.map(esc).join(' · ')}</p>` : ''}</details><div class="row small">Self-rating: ${['needs work', 'okay', 'strong'].map((t, i) => `<button class="chip${r === i ? ' on' : ''}" data-rate="${esc(key)}" data-v="${i}">${t}</button>`).join('')}</div></section>`; }
  V.review = id => { const r = D.cur.reviews[id], w = +id.slice(1, 3); if (!r) return `<a class="back" href="#/curriculum">← Curriculum</a><h1>Week ${w} review</h1>${badge('outline')}<p>Review day content is pending for this week. Use Flashcards and Assessments for this week's completed lessons.</p>`;
    return `<a class="back" href="#/curriculum">← Curriculum</a><h1>${esc(r.title)}</h1>${badge('complete')}<p>${esc(r.summary)}</p><section><h3>Checklist</h3>${r.checklist.map((c, i) => `<label class="check"><input type="checkbox" data-ms="${id}:${i}" ${st().milestones[id + ':' + i] ? 'checked' : ''}> ${esc(c)}</label>`).join('')}</section><section><h3>Week ${w} assessment</h3><div id="quiz"></div></section><section><h3>Mock interview (20 min)</h3><ol>${r.mock.map(m => `<li>${esc(m)}</li>`).join('')}</ol></section>`; };
  V.videos = () => { const ws = [...new Set(D.vids.videos.map(v => v.week))].sort((a, b) => a - b);
    return `<h1>Video library</h1><p class="muted">${D.vids.videos.length} verified YouTube videos and ${D.vids.courses.length} verified LinkedIn Learning courses. Each link was checked; titles, creators, durations and chapters come from the platform.</p>` + ws.map(w => `<section><details ${w === 1 ? 'open' : ''}><summary><b>Week ${w} · ${esc(D.cur.weeks[w - 1].title)}</b> <small class="muted">${D.vids.videos.filter(v => v.week === w).length} videos</small></summary>${D.vids.videos.filter(v => v.week === w).map(v => videoCard(v.id)).join('')}${D.vids.courses.filter(c => c.week === w).map(c => videoCard(c.id, 'course')).join('')}</details></section>`).join(''); };
  V.library = id => { if (id) { const a = D.lib.articles.find(x => x.id === id); return a ? `<a class="back" href="#/library">← Library</a><h1>${esc(a.title)}</h1><section class="article">${safeHTML(a.html)}</section><div class="row">${bmBtn('lib:' + id, a.title, '#/library/' + id)}</div>` : 'Not found'; }
    return `<h1>Knowledge library</h1><p class="muted">Reference cards and templates. Detailed explanations live in each lesson's Learn tab.</p><div class="stack">${D.lib.articles.map(a => `<a class="lesson-row" href="#/library/${a.id}"><span>${esc(a.title)}</span><small class="muted">${esc(a.tags.join(', '))}</small></a>`).join('')}</div><p class="muted small">More articles arrive with each completed week.</p>`; };
  V.labs = () => `<h1>Labs</h1><p class="muted">Guided practical exercises. Do these on a computer. Free unless marked.</p>` + D.cur.weeks.map(w => { const ls = D.labs.labs.filter(l => l.week === w.week); return ls.length ? `<section><details ${w.week === 1 ? 'open' : ''}><summary><b>Week ${w.week}</b> <small class="muted">${ls.filter(l => st().labs[l.id]).length}/${ls.length} done</small></summary><div class="stack">${ls.map(l => `<a class="lesson-row" href="#/lab/${l.id}"><span>${st().labs[l.id] ? '✓' : '○'} ${esc(l.title)}</span>${badge(l.status)}</a>`).join('')}</div></details></section>` : ''; }).join('') + `<section><h3>Starter datasets (synthetic)</h3><ul><li><a href="labs/datasets/soc-sample.csv" download>soc-sample.csv</a> - 30 sign-in events (original starter dataset)</li><li><a href="labs/datasets/soc-week1-extended.csv" download>soc-week1-extended.csv</a> - 121 events incl. spray, PowerShell, persistence</li><li><a href="labs/datasets/endpoint-week2.csv" download>endpoint-week2.csv</a> - synthetic endpoint process events for Week 2</li><li><a href="labs/datasets/aws-week3.json" download>aws-week3.json</a> - synthetic CloudTrail-like events and one GuardDuty-like finding</li><li><a href="labs/datasets/SOC-LAB.md" target="_blank">SOC-LAB.md</a> - original lab instructions</li></ul><p class="small muted">All IPs are RFC 5737 documentation / RFC 1918 ranges; all users and hosts are fictional.</p><h3>KQL datatable for soc-sample.csv</h3><button class="btn" id="dtbtn">Generate datatable snippet</button><pre id="dt" hidden></pre></section>`;
  V.lab = id => { const l = D.labs.labs.find(x => x.id === id); if (!l) return 'Not found';
    return `<a class="back" href="#/labs">← Labs</a><div class="tag">Week ${l.week} · ${esc(l.lesson)}</div><h1>${esc(l.title)}</h1>${badge(l.status)}${l.status === 'outline' ? '<p class="muted">Detailed steps are not written yet. Use the lesson outline task meanwhile.</p>' : `<p class="small muted">${esc(l.environment || '')} · ${esc(l.cost || '')}</p><section><ol class="steps">${l.steps.map((s, i) => `<li><label class="check"><input type="checkbox" data-ms="${id}:${i}" ${st().milestones[id + ':' + i] ? 'checked' : ''}> <span>${safeHTML(s)}</span></label></li>`).join('')}</ol><p><b>Expected result:</b> ${esc(l.expected)}</p>${(l.datasets || []).map(d => `<a class="btn" href="${esc(d)}" download>Download ${esc(d.split('/').pop())}</a>`).join(' ')}</section>`}<label class="check"><input type="checkbox" data-lab="${id}" ${st().labs[id] ? 'checked' : ''}> Lab completed</label><p><a class="btn" href="#/lesson/${esc(l.lesson)}">Back to lesson</a></p>`; };
  V.projects = () => `<h1>Projects</h1><p class="muted">Projects start alongside learning. Keep simulations clearly labeled - never describe lab work as production experience.</p>` + D.projects.projects.map(p => `<a class="lesson-row" href="#/project/${p.id}"><span><b>${esc(p.id.toUpperCase())}</b> · ${esc(p.title)} <small class="muted">weeks ${p.weeks.join('-')}</small></span>${badge(p.status.startsWith('complete') ? 'complete' : 'outline')}</a>`).join('');
  V.project = id => { const p = D.projects.projects.find(x => x.id === id); if (!p) return 'Not found';
    const sec = (t, a) => a && a.length ? `<section><h3>${t}</h3>${Array.isArray(a) ? `<ul>${a.map(x => `<li>${esc(typeof x === 'string' ? x : `Week ${x.week}${x.day ? ' day ' + x.day : ''}: ${x.text}`)}</li>`).join('')}</ul>` : `<p>${esc(a)}</p>`}</section>` : '';
    if (!p.steps) return `<a class="back" href="#/projects">← Projects</a><h1>${esc(p.title)}</h1>${badge('outline')}<section><p><b>Objective:</b> ${esc(p.objective)}</p><p><b>Deliverables:</b> ${esc(p.deliverables)}</p><p><b>Success criteria:</b> ${esc(p.success)}</p><p class="warn-t">${esc(p.costWarning)}</p>${(p.milestones || []).length ? `<h3>Milestones recorded so far</h3>${p.milestones.map((m, i) => `<label class="check"><input type="checkbox" data-ms="${id}:m${i}" ${st().milestones[id + ':m' + i] ? 'checked' : ''}> Week ${m.week}${m.day ? ' day ' + m.day : ''}: ${esc(m.text)}</label>`).join('')}` : ''}<p class="muted small">Full project guide is not written yet.</p></section>`;
    return `<a class="back" href="#/projects">← Projects</a><h1>${esc(p.title)}</h1>${badge('complete')}<p class="muted small">Weeks ${p.weeks.join('-')} · Week 1 and Week 2 milestones are specified in this guide.</p><p class="warn-t">${esc(p.honesty)}</p>` + sec('Objective', p.objective) + sec('Architecture', p.architecture) + sec('Required software', p.software) + sec('Hardware', p.hardware) + sec('Free alternatives', p.freeAlternatives) + sec('Setup', p.setup) +
      `<section><h3>Weekly milestones</h3>${p.milestones.map((m, i) => `<label class="check"><input type="checkbox" data-ms="${id}:m${i}" ${st().milestones[id + ':m' + i] ? 'checked' : ''}> Week ${m.week} day ${m.day}: ${esc(m.text)}</label>`).join('')}</section>` + sec('Implementation steps', p.steps) + sec('Expected outputs', p.expectedOutputs) + sec('Testing and validation', p.testing) + sec('Troubleshooting', p.troubleshooting) + `<section><h3>Documentation template</h3><pre>${esc(p.docTemplate.replace(/\\n/g, '\n'))}</pre></section>` + sec('GitHub deliverables', p.githubDeliverables) + sec('Interview questions', p.interview) + `<section><h3>Completion checklist</h3>${p.checklist.map((c, i) => `<label class="check"><input type="checkbox" data-ms="${id}:c${i}" ${st().milestones[id + ':c' + i] ? 'checked' : ''}> ${esc(c)}</label>`).join('')}</section>`; };
  function allQuestions() { const out = []; D.all.forEach(l => { const L = D.lessons[l.id]; if (L) L.interview.forEach((q, i) => out.push(Object.assign({ key: `${l.id}:${i}`, technology: D.cur.weeks[l.week - 1].title, category: 'Technical', lesson: l.id }, q))); else out.push({ key: `${l.id}:o`, q: l.outline.question, a: l.outline.answer + ' (Short outline answer - full model answer pending.)', difficulty: 'fundamental', technology: D.cur.weeks[l.week - 1].title, category: 'Technical', lesson: l.id }); }); D.ib.questions.forEach(q => out.push(Object.assign({ key: q.id }, q))); return out; }
  V.interview = () => { const qs = allQuestions(), cats = [...new Set(qs.map(q => q.category))], techs = [...new Set(qs.map(q => q.technology))];
    return `<h1>Interview prep</h1><p class="muted">${qs.length} questions. Filter, attempt aloud, then reveal.</p><div class="row"><select id="fcat"><option value="">All categories</option>${cats.map(c => `<option>${esc(c)}</option>`).join('')}</select><select id="ftech"><option value="">All technologies</option>${techs.map(c => `<option>${esc(c)}</option>`).join('')}</select><select id="fdiff"><option value="">All levels</option><option>fundamental</option><option>intermediate</option><option>advanced</option></select></div><div id="iqlist"></div>`; };
  function drawIQ() { const c = $('#fcat').value, t = $('#ftech').value, d = $('#fdiff').value; $('#iqlist').innerHTML = allQuestions().filter(q => (!c || q.category === c) && (!t || q.technology === t) && (!d || q.difficulty === d)).map(q => iq(q, q.key)).join(''); }
  // spaced repetition (SM-2 style, simplified)
  function deck() { return Object.entries(st().cards); }
  function addCards(lid) { const L = D.lessons[lid]; if (!L) return; L.flashcards.forEach((f, i) => S.ensureCard(`${lid}:${i}`, L.title)); save(); toast(`${L.flashcards.length} cards in your deck`); }
  function cardText(id) { const [lid, i] = id.split(':'); const L = D.lessons[lid]; return L && L.flashcards[+i]; }
  V.flashcards = () => { const due = deck().filter(([, c]) => c.due <= Date.now()); const total = deck().length;
    return `<h1>Flashcards</h1><p class="muted">${total} cards in your deck · ${due.length} due. Spaced repetition: Again / Hard / Good / Easy schedule the next review.</p>${total ? '' : '<p>Your deck is empty.</p>'}<button class="btn" id="addall">Add all cards from completed lessons</button><div id="fcbox"></div>`; };
  function drawCard() { const due = deck().filter(([, c]) => c.due <= Date.now()).sort((a, b) => a[1].due - b[1].due); const box = $('#fcbox'); if (!box) return; if (!due.length) { box.innerHTML = '<section><p>No cards due. Come back later.</p></section>'; return; } const [id] = due[0], f = cardText(id); if (!f) { delete st().cards[id]; save(); return drawCard(); }
    box.innerHTML = `<section class="card"><p class="small muted">${esc(st().cards[id].topic)} · ${due.length} due</p><p class="front">${esc(f.front)}</p><button class="btn" id="flip">Show answer</button><div id="back" hidden><p class="backt">${esc(f.back)}</p><div class="row">${['Again', 'Hard', 'Good', 'Easy'].map((t, q) => `<button class="btn${q === 2 ? ' primary' : ''}" data-grade="${q}" data-id="${esc(id)}">${t}</button>`).join('')}</div></div></section>`;
    $('#flip').onclick = () => { $('#back').hidden = false; $('#flip').hidden = true; }; }
  function grade(id, q) { const c = st().cards[id]; if (!c) return; S.scheduleCard(c, q); save(); drawCard(); }
  V.assess = () => `<h1>Assessments</h1><p class="muted">Quizzes with explanations, including visual questions: diagram identification, sequence ordering, architecture labeling, chart interpretation and spot-the-attack-path.</p><div class="stack">${Object.values(D.lessons).map(L => { const ids = L.assessments.map((_, i) => `${L.id}:${i}`), ans = ids.filter(i => st().quiz[i]), ok = ans.filter(i => st().quiz[i].ok).length; return `<a class="lesson-row" href="#/lesson/${L.id}/practice"><span>${esc(L.title)} <small class="muted">${L.assessments.length} questions</small></span><small>${ans.length ? `${ok}/${ans.length} correct` : 'not started'}</small></a>`; }).join('')}${Object.entries(D.cur.reviews || {}).map(([id, r]) => `<a class="lesson-row" href="#/review/${id}"><span><b>${esc(r.title)}</b></span></a>`).join('')}</div><p class="muted small">Assessments for other weeks arrive as their lessons are completed.</p>`;
  V.practice = () => `<h1>Practice</h1><div class="grid">${[['flashcards', 'Flashcards', 'Spaced repetition'], ['assess', 'Assessments', 'Quizzes + visual questions'], ['labs', 'Labs', 'Guided exercises'], ['interview', 'Interview prep', 'Question bank'], ['projects', 'Projects', 'Portfolio builds']].map(([r, t, d]) => `<a class="tile" href="#/${r}"><b>${t}</b><span class="muted small">${d}</span></a>`).join('')}</div>`;
  V.progress = () => { const done = core().filter(l => st().completed[l.id]).length, ts = topicStats(), q = Object.values(st().quiz), ok = q.filter(x => x.ok).length, ir = Object.values(st().interview);
    const rd = ir.length ? (ir.reduce((a, b) => a + b, 0) / ir.length / 2 * 100) : 0;
    return `<h1>Progress</h1><div class="grid"><section><h3>Lessons</h3><p class="big">${done}/78</p></section><section><h3>Quiz accuracy</h3><p class="big">${q.length ? Math.round(ok / q.length * 100) : 0}%</p><small>${q.length} answered</small></section><section><h3>Videos marked watched</h3><p class="big">${Object.keys(st().watched).length}</p><small>manual - not tracked automatically</small></section><section><h3>Labs</h3><p class="big">${Object.keys(st().labs).length}</p></section><section><h3>Flashcards</h3><p class="big">${deck().length}</p><small>${deck().reduce((a, [, c]) => a + c.lapses, 0)} lapses</small></section><section><h3>Interview readiness</h3><p class="big">${Math.round(rd)}%</p><small>${rd >= 75 ? 'advanced' : rd >= 45 ? 'intermediate' : 'fundamental'} · ${ir.length} self-rated</small></section><section><h3>Study time</h3><p class="big">${st().studyLog.reduce((a, b) => a + b.minutes, 0)} min</p></section></div>
    <section><h3>Strengths and weaknesses by topic</h3>${Object.keys(ts).length ? `<table><tr><th>Topic</th><th>Correct</th><th></th></tr>${Object.entries(ts).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).map(([k, x]) => `<tr><td>${esc(k)}</td><td>${x.ok}/${x.n}</td><td>${x.ok / x.n < 0.7 ? '<span class="bad">weak - revise</span>' : '<span class="good">strong</span>'}</td></tr>`).join('')}</table>` : '<p class="muted">Answer assessments to see topic strengths.</p>'}</section>
    <section><h3>By week</h3>${D.cur.weeks.map(w => { const d = w.lessons.filter(l => !l.bonus && st().completed[l.id]).length; return `<div class="wk"><span>W${w.week}</span><div class="bar"><span style="width:${d / 6 * 100}%"></span></div><small>${d}/6</small></div>`; }).join('')}</section>
    <section><h3>Per-lesson progress</h3><p class="muted small">${Object.keys(st().progress || {}).length} lessons opened on this device. Completion stays in the lesson checkbox and is included when you export.</p><ul class="small">${Object.entries(st().progress || {}).slice(-8).reverse().map(([id, p]) => `<li><a href="#/lesson/${esc(id)}">${esc(id)}</a> · ${esc(p.status || 'in_progress')}${p.mode ? ' · ' + esc(p.mode) : ''}</li>`).join('') || '<li class="muted">Open a lesson to start a progress record.</li>'}</ul></section>`; };
  V.notes = () => { const n = Object.entries(st().notes).filter(([, t]) => t && t.trim()), b = Object.entries(st().bookmarks);
    return `<h1>Notes & bookmarks</h1><section><h3>General notes</h3><textarea data-note="general" placeholder="Weak topics, questions, ideas...">${esc(st().notes.general || '')}</textarea></section><section><h3>Bookmarks (${b.length})</h3>${b.length ? `<ul>${b.map(([k, x]) => `<li><a href="${esc(x.route)}">${esc(x.title)}</a> <button class="mini" data-bm="${esc(k)}">remove</button></li>`).join('')}</ul>` : '<p class="muted">Use ☆ Bookmark on lessons and library articles.</p>'}</section><section><h3>Lesson notes (${n.filter(([k]) => k !== 'general').length})</h3>${n.filter(([k]) => k !== 'general').map(([k, t]) => `<details><summary>${esc(k.replace('lesson:', ''))}</summary><p>${esc(t)}</p><a href="#/lesson/${esc(k.replace('lesson:', ''))}">Open lesson</a></details>`).join('') || '<p class="muted">No lesson notes yet.</p>'}</section>`; };
  V.settings = () => `<h1>Settings & backup</h1><section><h3>Appearance</h3><div class="chips">${['system', 'light', 'dark'].map(t => `<button class="chip${st().settings.theme === t ? ' on' : ''}" data-theme="${t}">${t}</button>`).join('')}</div></section><section><h3>Learning mode</h3><div class="chips">${Object.entries(MODES).map(([k, t]) => `<button class="chip${mode() === k ? ' on' : ''}" data-mode="${k}">${t}</button>`).join('')}</div></section><section><h3>My familiarity (private, this device only)</h3><p class="small muted">Mark technologies as refresher or new. Stored only in local storage - never in the public repo.</p>${['Splunk', 'Sentinel/KQL', 'CrowdStrike', 'AWS', 'GCP', 'Okta', 'Elastic', 'QRadar', 'CyberArk', 'SailPoint', 'Palo Alto', 'Fortinet', 'Zscaler', 'Rapid7', 'ISO 27001', 'FedRAMP', 'ServiceNow', 'Kubernetes', 'Terraform', 'Wiz', 'Java', 'Go'].map(t => `<div class="fam"><span>${t}</span>${['new', 'refresher'].map(v => `<button class="chip${st().settings.familiarity[t] === v ? ' on' : ''}" data-fam="${t}" data-v="${v}">${v}</button>`).join('')}</div>`).join('')}</section><section><h3>Backup</h3><p class="small muted">Progress lives in this browser. Export regularly; import on another device. Do not commit backups to GitHub.</p><div class="row"><button class="btn primary" id="exp">Export progress (JSON)</button><label class="btn">Import<input type="file" id="imp" accept="application/json" hidden></label><button class="btn danger" id="rst">Reset all progress</button></div></section><section><h3>About</h3><p class="small">Static PWA, no backend, no tracking, no paid APIs. Content: <a href="https://github.com/t3ja-parw4tha/cyber-academy" target="_blank" rel="noopener">GitHub repo</a>. Lessons: ${Object.keys(D.lessons).length} complete, ${D.all.length - Object.keys(D.lessons).length} outline.</p></section>`;
  V.more = () => `<h1>All modules</h1><div class="grid">${MODULES.map(([r, t]) => `<a class="tile" href="#/${r}"><b>${t}</b></a>`).join('')}</div>`;
  // Search shell only. Results paint into #sresults so #sq is never recreated.
  const SEARCH_DEBOUNCE = 100, RESULT_CAP = 40, HAY_CAP = 1600;
  const searchPerf = { inputMs: [], paintMs: [] };
  let searchIndex = null, searchTimer = 0;
  const plain = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&[#a-z0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  const clip = s => s.length > HAY_CAP ? s.slice(0, HAY_CAP) : s;
  V.search = q => { q = q || ''; return `<h1>Search</h1><input id="sq" type="search" placeholder="Search lessons, videos, questions, labs..." value="${esc(q)}" autocomplete="off" enterkeyhint="search" aria-label="Search" aria-controls="sresults"><p id="smeta" class="muted small"></p><div id="sresults" class="stack"></div>`; };
  function hashVersion() {
    const parts = [String(D.cur && D.cur.schemaVersion)];
    for (const l of D.all || []) parts.push(l.id, l.title, l.status, (l.tags || []).join(','), l.outline && l.outline.concept || '');
    for (const id of Object.keys(D.lessons).sort()) { const L = D.lessons[id]; parts.push(id, L.title || '', L.summary || '', (L.tags || []).join(','), (L.docs || []).join(',')); }
    for (const r of (D.res && D.res.resources) || []) parts.push(r.id, r.title);
    for (const v of ((D.vids && D.vids.videos) || []).concat((D.vids && D.vids.courses) || [])) parts.push(v.id, v.title);
    let h = 2166136261; const s = parts.join('\n');
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return 'cv-' + (h >>> 0).toString(16);
  }
  function contentVersion() { if (!D._searchVer) D._searchVer = hashVersion(); return D._searchVer; }
  function invalidateSearch() { D._searchVer = null; searchIndex = null; }
  function indexItem(type, title, route, text) {
    const titleHay = plain(title);
    return { type, title: String(title || ''), route, titleHay, hay: clip(titleHay + ' ' + plain(text)) };
  }
  function buildIndex(version) {
    const items = [];
    const weekOf = w => { const wk = D.cur.weeks[w - 1]; return wk ? wk.title + ' ' + (wk.focus || '') : ''; };
    for (const l of D.all) {
      const L = D.lessons[l.id], bits = [weekOf(l.week), (l.tags || []).join(' ')];
      if (l.outline) bits.push(l.outline.concept, l.outline.lab, l.outline.question, l.outline.answer);
      if (L) {
        bits.push(L.summary, (L.objectives || []).join(' '), (L.tags || []).join(' '));
        for (const t of L.terms || []) bits.push(t.term, t.definition);
        for (const id of L.docs || []) { const r = D.resource[id]; bits.push(r ? (r.title + ' ' + r.provider + ' ' + r.id + ' ' + (r.note || '')) : id); }
        for (const f of L.flashcards || []) bits.push(f.front);
        for (const q of L.interview || []) bits.push(q.q);
        for (const s of L.sections || []) bits.push(s.heading, s.html || s.markdown || '');
      }
      items.push(indexItem('Lesson', l.title, '#/lesson/' + l.id, bits.join(' ')));
    }
    for (const [id, r] of Object.entries(D.cur.reviews || {})) items.push(indexItem('Review', r.title, '#/review/' + id, [r.summary, ...(r.mock || []), ...(r.checklist || [])].join(' ')));
    for (const v of D.vids.videos.concat(D.vids.courses)) items.push(indexItem('Video', v.title, '#/videos', (v.creator || '') + ' ' + (v.topic || '') + ' ' + (v.reason || '')));
    for (const a of D.lib.articles) items.push(indexItem('Library', a.title, '#/library/' + a.id, (a.tags || []).join(' ') + ' ' + (a.html || '')));
    for (const l of D.labs.labs) items.push(indexItem('Lab', l.title, '#/lab/' + l.id, (l.steps || []).join(' ')));
    for (const p of D.projects.projects) items.push(indexItem('Project', p.title, '#/project/' + p.id, [p.objective, p.deliverables, ...(p.milestones || []).map(m => m && (m.text || m))].join(' ')));
    for (const r of D.res.resources) items.push(indexItem('Resource', r.title, r.url, (r.provider || '') + ' ' + r.id + ' ' + (r.note || '') + ' ' + (r.kind || '')));
    for (const x of allQuestions()) items.push(indexItem('Interview', x.q, '#/interview', x.a || ''));
    for (const L of Object.values(D.lessons)) (L.flashcards || []).forEach(f => items.push(indexItem('Flashcard', f.front, '#/lesson/' + L.id + '/practice', f.back || '')));
    return { version, items };
  }
  function ensureIndex() {
    const version = contentVersion();
    if (!searchIndex || searchIndex.version !== version) searchIndex = buildIndex(version);
    return searchIndex;
  }
  function queryItems(items, q, cap) {
    const terms = String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    const out = [];
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      let match = true;
      for (let t = 0; t < terms.length; t++) if (it.hay.indexOf(terms[t]) < 0) { match = false; break; }
      if (!match) continue;
      let score = 0;
      for (let t = 0; t < terms.length; t++) score += it.titleHay.indexOf(terms[t]) >= 0 ? 3 : 1;
      out.push({ type: it.type, title: it.title, route: it.route, score });
    }
    out.sort((a, b) => b.score - a.score || (a.title < b.title ? -1 : a.title > b.title ? 1 : 0));
    if (out.length > cap) out.length = cap;
    return out;
  }
  function search(q) { const trimmed = String(q || '').trim(); return trimmed.length < 2 ? [] : queryItems(ensureIndex().items, trimmed, RESULT_CAP); }
  function benchSearch(mult) {
    const base = ensureIndex();
    const items = [];
    for (let n = 0; n < mult; n++) for (let i = 0; i < base.items.length; i++) items.push(base.items[i]);
    const qs = ['password spraying', 'splunk', 'cloudtrail', 'siem', 'iam'];
    const times = [];
    for (let r = 0; r < 8; r++) for (const q of qs) { const t0 = performance.now(); queryItems(items, q, RESULT_CAP); times.push(performance.now() - t0); }
    times.sort((a, b) => a - b);
    return { base: base.items.length, items: items.length, median: times[Math.floor(times.length / 2)], max: times[times.length - 1] };
  }
  function paintSearch(raw) {
    const t0 = performance.now();
    const meta = $('#smeta'), box = $('#sresults');
    if (!meta || !box) { searchPerf.paintMs.push(performance.now() - t0); return; }
    const q = String(raw || '').trim();
    if (q.length < 2) {
      meta.textContent = 'Type at least 2 characters.';
      if (box.childElementCount) box.replaceChildren();
      box._keys = '';
      searchPerf.paintMs.push(performance.now() - t0);
      return;
    }
    const res = search(q);
    meta.textContent = res.length + (res.length === 1 ? ' result' : ' results');
    const frag = document.createDocumentFragment(), have = new Map(), keys = [], seen = new Set();
    for (const el of box.children) have.set(el.dataset.k, el);
    for (let i = 0; i < res.length; i++) {
      const r = res[i];
      let k = r.type + '\n' + r.route + '\n' + r.title;
      if (seen.has(k)) k += '#' + i;
      seen.add(k); keys.push(k);
      let a = have.get(k);
      if (!a) {
        a = document.createElement('a');
        a.className = 'lesson-row';
        a.dataset.k = k;
        a.href = r.route;
        if (/^https?:/i.test(r.route)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        const span = document.createElement('span'); span.textContent = r.title;
        const small = document.createElement('small'); small.className = 'muted'; small.textContent = r.type;
        a.append(span, small);
      }
      frag.appendChild(a);
    }
    const sig = keys.join('\u0001');
    if (sig !== box._keys) { box._keys = sig; box.replaceChildren(frag); }
    searchPerf.paintMs.push(performance.now() - t0);
  }
  function queueSearch(i) {
    const t0 = performance.now();
    route.typing = true;
    try {
      const q = i.value;
      const next = '#/search/' + encodeURIComponent(q);
      if (location.hash !== next) history.replaceState(null, '', next);
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => { requestAnimationFrame(() => paintSearch(q)); }, SEARCH_DEBOUNCE);
    } finally { route.typing = false; }
    searchPerf.inputMs.push(performance.now() - t0);
  }
  function mountSearch(q) {
    const i = $('#sq'); if (!i) return;
    if (i.value !== q && document.activeElement !== i) i.value = q;
    if (!i.dataset.wired) {
      i.dataset.wired = '1';
      i.addEventListener('compositionstart', () => { i._composing = true; });
      i.addEventListener('compositionend', () => { i._composing = false; queueSearch(i); });
      i.addEventListener('input', e => { if (i._composing || e.isComposing) return; queueSearch(i); });
      i.addEventListener('focus', () => { ensureIndex(); });
      if (document.activeElement !== i) {
        i.focus({ preventScroll: true });
        const n = i.value.length;
        try { i.setSelectionRange(n, n); } catch (err) {}
      }
    }
    paintSearch(i.value);
  }

  // ---------- router + post-render wiring ----------
  function markNav(name) {
    document.querySelectorAll('[data-nav]').forEach(x => x.classList.toggle('on', x.dataset.nav === name || (name === 'lesson' && x.dataset.nav === 'curriculum') || (['flashcards', 'assess', 'labs', 'interview', 'projects', 'practice'].includes(name) && x.dataset.nav === 'practice')));
  }
  function route() {
    const h = location.hash.replace(/^#\/?/, '') || 'today', [name, a, b] = h.split('/');
    if (name === 'search' && $('#sq')) {
      if (!route.typing) {
        const q = decodeURIComponent(a || ''), i = $('#sq');
        if (i.value !== q) {
          i.value = q;
          if (document.activeElement === i) { const n = q.length; try { i.setSelectionRange(n, n); } catch (err) {} }
        }
        paintSearch(i.value);
      }
      markNav(name);
      if (!route.keep) window.scrollTo(0, 0); route.keep = false;
      return;
    }
    const fn = V[name] || V.today;
    app.innerHTML = fn(decodeURIComponent(a || ''), b);
    markNav(name);
    wire(name, a, b); if (!route.keep) window.scrollTo(0, 0); route.keep = false;
  }
  function wire(name, a, b) {
    if (name === 'lesson') { const L = D.lessons[a]; if (L) {
      app.querySelectorAll('.vslot').forEach(el => window.CAVisuals.render(el, L.visuals[+el.dataset.v]));
      const qz = $('#quiz'); if (qz) L.assessments.forEach((it, i) => { const d = document.createElement('div'); d.className = 'qwrap'; qz.appendChild(d); window.CAAssess.render(d, it, { visuals: L.visuals, n: i, onResult: ok => recordQuiz(`${L.id}:${i}`, it.topic, ok) }); }); } }
    if (name === 'review' && /^w\d\d-r$/.test(a || '')) { const qz = $('#quiz'); if (qz) { const week = +a.slice(1, 3); const items = Object.values(D.lessons).filter(L => L.week === week && !L.bonus).flatMap(L => L.assessments.slice(0, 2).map((it, i) => ({ it, L, i }))); items.forEach(({ it, L, i }, n) => { const d = document.createElement('div'); d.className = 'qwrap'; qz.appendChild(d); window.CAAssess.render(d, it, { visuals: L.visuals, n: 100 + n, onResult: ok => recordQuiz(`${a}:${L.id}:${i}`, it.topic, ok) }); }); } }
    if (name === 'lesson' && a && D.lessons[a]) S.touchLesson(a, { mode: mode(), lastTab: b || 'learn', status: st().completed[a] ? 'complete' : 'in_progress' });
    if (name === 'interview') { ['#fcat', '#ftech', '#fdiff'].forEach(s => $(s).onchange = drawIQ); drawIQ(); }
    if (name === 'flashcards') { drawCard(); $('#addall').onclick = () => { Object.keys(D.lessons).forEach(addCards); route(); }; }
    if (name === 'search') mountSearch(decodeURIComponent(a || ''));
    if (name === 'today') { $('#logbtn').onclick = () => { const m = +$('#mins').value; if (m > 0) { st().studyLog.push({ date: new Date().toISOString().slice(0, 10), minutes: m, note: $('#mnote').value.slice(0, 200) }); save(); toast('Logged'); route(); } }; }
    if (name === 'labs') { $('#dtbtn').onclick = async () => { const csv = await fetch('labs/datasets/soc-sample.csv').then(r => r.text()); const rows = csv.trim().split('\n').slice(1).map(r => r.split(',')); const pre = $('#dt'); pre.hidden = false; pre.textContent = `let auth = datatable(timestamp:datetime, user:string, src_ip:string, action:string, host:string)[\n${rows.map(r => `  datetime(${r[0]}), "${r[1]}", "${r[2]}", "${r[3]}", "${r[4]}"`).join(',\n')}\n];\nauth | where action == "failure" | summarize count() by user, src_ip`; }; }
    if (name === 'settings') {
      $('#exp').onclick = () => { const a2 = document.createElement('a'); a2.href = URL.createObjectURL(new Blob([S.exportJSON()], { type: 'application/json' })); a2.download = `cyber-academy-progress-${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(a2); a2.click(); a2.remove(); toast('Backup downloaded'); };
      $('#imp').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { S.replace(JSON.parse(await f.text())); applyTheme(); toast('Progress restored'); route(); } catch (err) { alert('Invalid backup file: ' + err.message); } };
      $('#rst').onclick = () => { if (confirm('Delete all progress on this device? Export a backup first.')) { S.reset(); route(); } };
    }
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.mode) { st().settings.mode = t.dataset.mode; save(); route.keep = true; route(); }
    else if (t.dataset.bm) { bm(t.dataset.bm, t.dataset.title, t.dataset.route); route.keep = true; route(); }
    else if (t.dataset.watch) { const w = st().watched; w[t.dataset.watch] ? delete w[t.dataset.watch] : w[t.dataset.watch] = Date.now(); save(); t.textContent = w[t.dataset.watch] ? '✓ Marked watched' : 'Mark watched'; }
    else if (t.dataset.rate) { st().interview[t.dataset.rate] = +t.dataset.v; save(); t.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === t)); }
    else if (t.dataset.addcards) addCards(t.dataset.addcards);
    else if (t.dataset.grade) grade(t.dataset.id, +t.dataset.grade);
    else if (t.dataset.theme) { st().settings.theme = t.dataset.theme; save(); applyTheme(); route.keep = true; route(); }
    else if (t.dataset.fam) { const f = st().settings.familiarity; f[t.dataset.fam] === t.dataset.v ? delete f[t.dataset.fam] : f[t.dataset.fam] = t.dataset.v; save(); route.keep = true; route(); }
  });
  document.addEventListener('change', e => { const t = e.target;
    if (t.dataset.done) { S.setLessonComplete(t.dataset.done, t.checked); toast(t.checked ? 'Lesson complete' : 'Marked incomplete'); }
    if (t.dataset.ms) { t.checked ? st().milestones[t.dataset.ms] = Date.now() : delete st().milestones[t.dataset.ms]; save(); }
    if (t.dataset.lab) { t.checked ? st().labs[t.dataset.lab] = Date.now() : delete st().labs[t.dataset.lab]; save(); } });
  document.addEventListener('input', e => { const t = e.target; if (t.dataset.note) { st().notes[t.dataset.note] = t.value; clearTimeout(t._s); t._s = setTimeout(save, 300); } });
  function applyTheme() { const th = st().settings.theme; document.documentElement.dataset.theme = th === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : th; }
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  $('#nav').innerHTML = NAV.map(([r, t, i]) => `<a data-nav="${r}" href="#/${r}"><span aria-hidden="true">${i}</span>${t}</a>`).join('');
  $('#side').innerHTML = MODULES.map(([r, t]) => `<a data-nav="${r}" href="#/${r}">${t}</a>`).join('');
  $('#themebtn').onclick = () => { const cur = document.documentElement.dataset.theme; st().settings.theme = cur === 'dark' ? 'light' : 'dark'; save(); applyTheme(); };
  applyTheme();
  load().then(() => {
    window.addEventListener('hashchange', route); route(); document.body.classList.add('ready');
    const warm = () => { try { ensureIndex(); } catch (err) { /* content not ready */ } };
    if (window.requestIdleCallback) requestIdleCallback(warm, { timeout: 1500 }); else setTimeout(warm, 400);
  }).catch(e => { app.innerHTML = `<section class="panel warn"><h2>Could not load content</h2><p>${esc(e.message)}</p><p>If you are offline, open the app once online so it can cache content.</p></section>`; });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    let hadController = !!navigator.serviceWorker.controller;
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController) { hadController = true; return; }
      if (reloading) return;
      reloading = true;
      location.reload();
    });
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(reg => {
      let lastCheck = 0;
      const check = () => {
        const now = Date.now();
        if (now - lastCheck < 60000) return;
        lastCheck = now;
        reg.update().catch(() => {});
      };
      check();
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
    }).catch(() => {});
  }
  window.CAApp = { D, route, contentVersion, ensureSearchIndex: ensureIndex, invalidateSearch, query: search, perf: searchPerf, benchSearch, searchIndex: () => searchIndex };
})();
